import { Component, OnInit, signal } from '@angular/core';
import {
  NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardContent,
  IonButton, IonIcon, IonImg, IonBadge, IonSpinner, IonFab, IonFabButton,
  IonSearchbar
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, trashOutline, eyeOutline } from 'ionicons/icons';
import { ApiService } from '../../../services/api';
import { Team } from '../../../models/team';
import { ViewWillEnter } from '@ionic/angular';

@Component({
  selector: 'app-team-list',
  templateUrl: './team-list.page.html',
  styleUrls: ['./team-list.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButton,
    IonCard, IonCardContent,
    IonIcon, IonImg, IonBadge, IonSpinner, IonFab, IonFabButton, IonSearchbar,
  ],
})
export class TeamListPage implements OnInit, ViewWillEnter {
  teams = signal<Team[]>([]);
  loading = signal(true);
  searchTerm = '';

  constructor(
    private api: ApiService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ addOutline, createOutline, trashOutline, eyeOutline });
  }

  ngOnInit() { this.getAllTeams(); }

  ionViewWillEnter() { this.getAllTeams(); }

  getAllTeams() {
    this.loading.set(true);
    this.api.getTeams().subscribe(teams => {
      this.teams.set(teams);
      this.loading.set(false);
    });
  }

  // Filtra as seleções conforme o texto escrito na barra de pesquisa.
  get filteredTeams(): Team[] {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.teams();
    }

    return this.teams().filter(team =>
      team.country.toLowerCase().includes(term) ||
      team.coach.toLowerCase().includes(term) ||
      team.confederation.toLowerCase().includes(term) ||
      team.fifaRanking.toString().includes(term)
    );
  }

  goToDetail(id: string) { this.navCtrl.navigateForward(`/teams/${id}`); }
  goToEdit(id: string) { this.navCtrl.navigateForward(`/teams/${id}/edit`); }
  goToNew() { this.navCtrl.navigateForward('/teams/new'); }

  async confirmarDelete(id: string) {
    // Só permite apagar seleções que não tenham jogadores associados.
    this.api.getPlayersByTeam(id).subscribe({
      next: async (players) => {
        if (players.length > 0) {
          const alert = await this.alertCtrl.create({
            header: 'Não é possível remover',
            message: `Esta seleção tem ${players.length} jogador(es). Remove os jogadores primeiro.`,
            buttons: ['OK']
          });
          await alert.present();
          return;
        }
        await this.mostrarAlertDelete(id);
      },
      error: async () => {
        // No MockAPI, 404 significa que não foram encontrados jogadores.
        await this.mostrarAlertDelete(id);
      }
    });
  }

  private async mostrarAlertDelete(id: string) {
    const alert = await this.alertCtrl.create({
      header: 'Remover Seleção',
      message: 'Tens a certeza que queres remover esta seleção?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            this.api.deleteTeam(id).subscribe(() => this.getAllTeams());
          }
        }
      ]
    });
    await alert.present();
  }
}
