import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonIcon, IonCard, IonCardContent,
  IonImg, IonBadge, IonList, IonItem, IonLabel, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline } from 'ionicons/icons';
import { ApiService } from '../../../services/api';
import { Player } from '../../../models/player';
import { Team } from '../../../models/team';
import { AgePipe } from '../../../pipes/age.pipe';

@Component({
  selector: 'app-player-detail',
  templateUrl: './player-detail.page.html',
  styleUrls: ['./player-detail.page.scss'],
  standalone: true,
  imports: [
    AgePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonButton, IonIcon, IonCard, IonCardContent, IonImg, IonBadge,
    IonList, IonItem, IonLabel, IonSpinner,
  ],
})
export class PlayerDetailPage implements OnInit {
  player = signal<Player | null>(null);
  team   = signal<Team | null>(null);
  loading = signal(true);

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ createOutline, trashOutline });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getPlayer(id).subscribe(p => {
        this.player.set(p);
        this.loading.set(false);
        this.api.getTeam(p.teamId).subscribe(t => this.team.set(t));
      });
    }
  }

  goToEdit() { this.navCtrl.navigateForward(`/players/${this.player()?.id}/edit`); }

  async confirmarDelete() {
    const id = this.player()?.id;
    if (!id) return;
    const alert = await this.alertCtrl.create({
      header: 'Remover Jogador',
      message: 'Esta ação irá remover o jogador permanentemente.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            this.api.deletePlayer(id).subscribe(() => this.navCtrl.navigateBack('/players'));
          }
        }
      ]
    });
    await alert.present();
  }
}
