<?php

namespace App\Mail;

use App\Models\PerfilEmpleado;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PerfilVacanteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public PerfilEmpleado $perfil,
        public string $pdfBinary,
        public ?object $empresa = null
    ) {}

    public function envelope(): Envelope
    {
        $puestoNombre = $this->perfil->puesto?->nombre ?? 'Vacante';
        return new Envelope(
            subject: "Perfil de Vacante Freelance: {$puestoNombre}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.perfil-vacante',
        );
    }

    public function attachments(): array
    {
        $puestoSlug = str($this->perfil->puesto?->nombre ?? 'perfil')->slug();

        return [
            Attachment::fromData(fn () => $this->pdfBinary, "Perfil_Vacante_{$puestoSlug}.pdf")
                ->withMime('application/pdf'),
        ];
    }
}