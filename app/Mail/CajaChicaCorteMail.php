<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CajaChicaCorteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $periodoTexto,
        public string $sucursalNombre,
        public array $resumen,
        public string $pdfBinary,
        public string $pdfFilename
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Corte de Caja Chica - {$this->sucursalNombre} ({$this->periodoTexto})"
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: "
                <div style='font-family: Arial, sans-serif; color: #1f2937; max-width: 600px;'>
                    <h2 style='color: #0277bd; margin-bottom: 4px;'>Corte de Caja Chica</h2>
                    <p style='margin-top: 0; color: #6b7280;'>Sucursal: <strong>{$this->sucursalNombre}</strong> • Periodo: <strong>{$this->periodoTexto}</strong></p>
                    <table style='width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;'>
                        <tr style='background: #f3f4f6;'>
                            <td style='padding: 8px; border: 1px solid #e5e7eb;'>Saldo Inicial</td>
                            <td style='padding: 8px; border: 1px solid #e5e7eb; text-align: right; font-weight: bold;'>$" . number_format($this->resumen['saldo_inicial'], 2) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px; border: 1px solid #e5e7eb;'>Incrementos Aprobados</td>
                            <td style='padding: 8px; border: 1px solid #e5e7eb; text-align: right; color: #059669; font-weight: bold;'>+$" . number_format($this->resumen['incrementos_aprobados'], 2) . "</td>
                        </tr>
                        <tr style='background: #f3f4f6;'>
                            <td style='padding: 8px; border: 1px solid #e5e7eb;'>Total Gastado</td>
                            <td style='padding: 8px; border: 1px solid #e5e7eb; text-align: right; color: #dc2626; font-weight: bold;'>-$" . number_format($this->resumen['total_gastos'], 2) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px; border: 1px solid #e5e7eb; font-weight: bold;'>Saldo Disponible</td>
                            <td style='padding: 8px; border: 1px solid #e5e7eb; text-align: right; color: #0277bd; font-weight: bold;'>$" . number_format($this->resumen['saldo_disponible'], 2) . "</td>
                        </tr>
                    </table>
                    <p style='font-size: 13px; color: #4b5563;'>Se adjunta el reporte detallado en formato PDF correspondiente al periodo seleccionado.</p>
                </div>
            "
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromData(fn () => $this->pdfBinary, $this->pdfFilename)
                ->withMime('application/pdf'),
        ];
    }
}