<!DOCTYPE html>
<html lang="es">
<body style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.5;">
    <h2 style="color: #0277bd;">Solicitud de Perfil / Vacante Freelance</h2>
    <p>Estimado colaborador / agencia,</p>
    <p>
        Adjunto a este correo encontrarás la ficha técnica en formato PDF correspondiente a la vacante de
        <strong>{{ $perfil->puesto?->nombre ?? 'Puesto' }}</strong>
        (Vacantes requeridas: <strong>{{ $perfil->vacantes }}</strong>).
    </p>
    <p style="font-size: 12px; color: #64748b;">
        Enviado desde el sistema de Recursos Humanos — {{ $empresa->nombre_comercial ?? 'AV RENTALS' }}.
    </p>
</body>
</html>