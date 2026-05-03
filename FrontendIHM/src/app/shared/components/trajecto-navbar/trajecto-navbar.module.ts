import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { TrajectoNavbarComponent } from './trajecto-navbar.component';
import { TrajectoFooterComponent } from './trajecto-footer.component';
import { TrajectoShellComponent } from './trajecto-shell.component';
import { SharedPipesModule } from '../../pipes/shared-pipes.module';

@NgModule({
    imports: [CommonModule, RouterModule, TooltipModule, SharedPipesModule],
    declarations: [TrajectoNavbarComponent, TrajectoFooterComponent, TrajectoShellComponent],
    exports: [TrajectoNavbarComponent, TrajectoFooterComponent, TrajectoShellComponent]
})
export class TrajectoNavbarModule { }
