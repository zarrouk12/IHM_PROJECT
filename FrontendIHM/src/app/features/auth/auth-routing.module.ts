import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LoginPageComponent } from './pages/login-page.component';
import { RegisterPageComponent } from './pages/register-page.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            { path: 'login', component: LoginPageComponent },
            { path: 'register', component: RegisterPageComponent }
        ])
    ],
    exports: [RouterModule]
})
export class AuthRoutingModule {
}
