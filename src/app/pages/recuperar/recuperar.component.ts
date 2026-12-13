// recuperar.component.ts
import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-recuperar',
    templateUrl: './recuperar.component.html',
    styleUrls: ['./recuperar.component.css']      // <-- añadir
  })
  export class RecuperarComponent {
    email = '';
    cargando = false;                              // <-- añadir
  
    constructor(private auth: AuthService) {}
  
    enviar(form: NgForm) {
      if (form.invalid) { return; }
      this.cargando = true;
      Swal.fire({ allowOutsideClick: false, text: 'Enviando...' });
      Swal.showLoading();
  
      const aviso = () => {
        this.cargando = false;
        Swal.fire('Revisa tu correo',
          'Si el email está registrado, recibirás un enlace para restablecer la contraseña.', 'success');
      };
  
      this.auth.recuperarPassword(this.email).subscribe(
        aviso,
        (err) => { console.error('Error al recuperar contraseña:', err); aviso(); }
      );
    }
  }