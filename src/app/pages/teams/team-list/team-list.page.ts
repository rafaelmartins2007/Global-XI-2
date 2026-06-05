import { Component, OnInit, signal } from '@angular/core';
import { NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle,
  IonButtons, IonButton, IonIcon, IonFab, IonFabButton, IonImg, IonBadge, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircleOutline, createOutline, trashOutline, eyeOutline } from 'ionicons/icons';
import { ApiService } from '../../../services/api';
import { Team } from '../../../models/team';

@Component({
  selector: 'app-team-list',
  templateUrl: './team-list.page.html',
  styleUrls: ['./team-list.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
    IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle,
    IonIcon, IonFab, IonFabButton, IonImg, IonBadge, IonSpinner,
  ],
})
export class TeamListPage implements OnInit {
  teams = signal<Team[]>([]);
  loading = signal(true);

  constructor(
    private api: ApiService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ addCircleOutline, createOutline, trashOutline, eyeOutline });
  }

  ngOnInit() { this.getAllTeams(); }

  getAllTeams() {
    this.loading.set(true);
    this.api.getTeams().subscribe(teams => {
      this.teams.set(teams);
      this.loading.set(false);
    });
  }

  goToDetail(id: string) { this.navCtrl.navigateForward(`/teams/${id}`); }
  goToEdit(id: string)   { this.navCtrl.navigateForward(`/teams/${id}/edit`); }
  goToNew()              { this.navCtrl.navigateForward('/teams/new'); }

  async confirmarDelete(id: string) {
    // Verificar se a equipa tem jogadores
    this.api.getPlayersByTeam(id).subscribe(async (players) => {
      if (players.length > 0) {
        const alert = await this.alertCtrl.create({
          header: 'Não é possível remover',
          message: `Esta seleção tem ${players.length} jogador(es). Remove os jogadores primeiro.`,
          buttons: ['OK']
        });
        await alert.present();
        return;
      }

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
    });
  }
}
