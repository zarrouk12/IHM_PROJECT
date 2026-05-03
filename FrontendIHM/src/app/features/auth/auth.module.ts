import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginPageComponent } from './pages/login-page.component';
import { RegisterPageComponent } from './pages/register-page.component';
import { SharedPipesModule } from '../../shared/pipes/shared-pipes.module';

@NgModule({
    declarations: [LoginPageComponent, RegisterPageComponent],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        AuthRoutingModule,
        ButtonModule,
        CardModule,
        DropdownModule,
        InputTextModule,
        PasswordModule,
        MessageModule,
        SharedPipesModule
    ]
})
export class AuthModule {
}
