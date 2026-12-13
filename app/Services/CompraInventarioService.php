<?php

namespace App\Services;

use App\Models\Compra;
use App\Models\CompraHistorial;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CompraInventarioService
{
    /**
     * Cambia el estatus de una compra, aplica/revierte inventario si corresponde
     * y deja registro en el historial de compras.
     */
    public function procesarCambioEstatus(Compra $compra, string $nuevoEstatus): string
    {
        return DB::transaction(function () use ($compra, $nuevoEstatus) {
            $compra->loadMissing('detalles');
            $estatusAnterior = $compra->estatus;

            if ($estatusAnterior === $nuevoEstatus) {
                return 'Sin cambios en el estatus.';
            }

            $mensajeInventario = '';

            // 1. Si pasa a RECIBIDA y aún no se había sumado al inventario -> INCREMENTAR INVENTARIO
            if ($nuevoEstatus === 'recibida' && !$compra->inventario_aplicado) {
                $aplicados = $this->ajustarStockCompra($compra, +1);
                $compra->inventario_aplicado = true;
                $mensajeInventario = $aplicados > 0
                    ? "Se ingresaron {$aplicados} partida(s) al inventario."
                    : "Orden marcada como recibida (partidas sin artículo vinculado de catálogo).";

                CompraHistorial::create([
                    'sucursal_id'      => $compra->sucursal_id,
                    'compra_id'        => $compra->id,
                    'user_id'          => Auth::id(),
                    'accion'           => 'inventario_ingresado',
                    'estatus_anterior' => $estatusAnterior,
                    'estatus_nuevo'    => $nuevoEstatus,
                    'detalle'          => $mensajeInventario,
                ]);
            }
            // 2. Si estaba RECIBIDA (con inventario ya aplicado) y pasa a CANCELADA o PENDIENTE -> REVERTIR INVENTARIO
            elseif ($estatusAnterior === 'recibida' && $compra->inventario_aplicado && in_array($nuevoEstatus, ['cancelada', 'pendiente'], true)) {
                $revertidos = $this->ajustarStockCompra($compra, -1);
                $compra->inventario_aplicado = false;
                $mensajeInventario = $revertidos > 0
                    ? "Se revirtieron {$revertidos} partida(s) del inventario por cambio a {$nuevoEstatus}."
                    : "Inventario revertido.";

                CompraHistorial::create([
                    'sucursal_id'      => $compra->sucursal_id,
                    'compra_id'        => $compra->id,
                    'user_id'          => Auth::id(),
                    'accion'           => 'inventario_revertido',
                    'estatus_anterior' => $estatusAnterior,
                    'estatus_nuevo'    => $nuevoEstatus,
                    'detalle'          => $mensajeInventario,
                ]);
            }

            $compra->estatus = $nuevoEstatus;
            $compra->save();

            CompraHistorial::create([
                'sucursal_id'      => $compra->sucursal_id,
                'compra_id'        => $compra->id,
                'user_id'          => Auth::id(),
                'accion'           => 'estatus_cambiado',
                'estatus_anterior' => $estatusAnterior,
                'estatus_nuevo'    => $nuevoEstatus,
                'detalle'          => "Estatus actualizado de '" . strtoupper($estatusAnterior) . "' a '" . strtoupper($nuevoEstatus) . "'. {$mensajeInventario}",
            ]);

            return trim("Estatus actualizado a " . strtoupper($nuevoEstatus) . ". {$mensajeInventario}");
        });
    }

    /**
     * Registra un evento informativo en el historial (creación, edición, envío de correo, etc.)
     */
    public function registrarEvento(Compra $compra, string $accion, string $detalle): void
    {
        CompraHistorial::create([
            'sucursal_id'      => $compra->sucursal_id,
            'compra_id'        => $compra->id,
            'user_id'          => Auth::id(),
            'accion'           => $accion,
            'estatus_anterior' => $compra->estatus,
            'estatus_nuevo'    => $compra->estatus,
            'detalle'          => $detalle,
        ]);
    }

    /**
     * Suma ($signo = +1) o resta ($signo = -1) las cantidades compradas en la tabla de inventario.
     */
    public function ajustarStockCompra(Compra $compra, int $signo): int
    {
        $compra->loadMissing('detalles');
        $partidasActualizadas = 0;

        $tablaInventario = $this->detectarTablaInventario();
        if (!$tablaInventario) {
            return 0;
        }

        $columnaStock = $this->detectarColumnaStock($tablaInventario);
        if (!$columnaStock) {
            return 0;
        }

        $tieneSucursalId = Schema::hasColumn($tablaInventario, 'sucursal_id');

        foreach ($compra->detalles as $detalle) {
            $cantidad = (float) $detalle->cantidad;
            if ($cantidad <= 0) {
                continue;
            }

            $delta = $cantidad * $signo;
            $registro = null;

            // 1. Buscar por articulo_id si viene vinculado del catálogo
            if (!empty($detalle->articulo_id)) {
                $registro = DB::table($tablaInventario)->where('id', $detalle->articulo_id)->first();
            }

            // 2. Respaldo: buscar por nombre exacto en la misma sucursal si se escribió manualmente
            if (!$registro && !empty($detalle->descripcion) && Schema::hasColumn($tablaInventario, 'nombre')) {
                $q = DB::table($tablaInventario)->where('nombre', trim($detalle->descripcion));
                if ($tieneSucursalId) {
                    $q->where('sucursal_id', $compra->sucursal_id);
                }
                $registro = $q->first();
            }

            if ($registro) {
                $stockActual = (float) ($registro->{$columnaStock} ?? 0);
                $nuevoStock  = max(0, $stockActual + $delta);

                $updateData = [$columnaStock => $nuevoStock];
                if (Schema::hasColumn($tablaInventario, 'updated_at')) {
                    $updateData['updated_at'] = now();
                }

                // Actualizar también precio_compra / costo si es entrada positiva
                if ($signo > 0 && (float) $detalle->precio_unitario > 0) {
                    foreach (['precio_compra', 'costo', 'ultimo_costo'] as $colCosto) {
                        if (Schema::hasColumn($tablaInventario, $colCosto)) {
                            $updateData[$colCosto] = (float) $detalle->precio_unitario;
                            break;
                        }
                    }
                }

                DB::table($tablaInventario)
                    ->where('id', $registro->id)
                    ->update($updateData);

                $partidasActualizadas++;
            }
        }

        return $partidasActualizadas;
    }

    private function detectarTablaInventario(): ?string
    {
        foreach (['articulos', 'equipos', 'productos', 'inventario'] as $tabla) {
            if (Schema::hasTable($tabla)) {
                return $tabla;
            }
        }
        return null;
    }

    private function detectarColumnaStock(string $tabla): ?string
    {
        foreach (['existencia', 'existencias', 'stock', 'stock_actual', 'cantidad', 'cantidad_disponible'] as $col) {
            if (Schema::hasColumn($tabla, $col)) {
                return $col;
            }
        }
        return null;
    }
}