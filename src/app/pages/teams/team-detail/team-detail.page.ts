import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonIcon, IonImg, IonBadge, IonSegment, IonSegmentButton,
  IonLabel, IonList, IonItem, IonAvatar, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline, addOutline, arrowUpOutline, arrowDownOutline, removeOutline } from 'ionicons/icons';
import { ApiService } from '../../../services/api';
import { Team } from '../../../models/team';
import { Player } from '../../../models/player';
import { AgePipe } from '../../../pipes/age.pipe';

@Component({
  selector: 'app-team-detail',
  templateUrl: './team-detail.page.html',
  styleUrls: ['./team-detail.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonButton, IonIcon,
    IonImg, IonBadge, IonSegment, IonSegmentButton, IonLabel,
    IonList, IonItem, IonAvatar, IonSpinner, AgePipe,
  ],
})
export class TeamDetailPage implements OnInit {
  team = signal<Team | null>(null);
  players = signal<Player[]>([]);
  loading = signal(true);

  segmento: 'titulares' | 'suplentes' = 'titulares';
  sortGoals: 'asc' | 'desc' | null = null;
  sortGames: 'asc' | 'desc' | null = null;

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ createOutline, trashOutline, addOutline, arrowUpOutline, arrowDownOutline, removeOutline });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.getTeam(id).subscribe(t => { this.team.set(t); this.loading.set(false); });
      // Carrega os jogadores desta seleção.
      this.api.getPlayersByTeam(id).subscribe({
        next: p => this.players.set(p),
        // No MockAPI, 404 significa que não foram encontrados jogadores.
        error: () => this.players.set([])
      });
    }
  }

  get starters(): Player[] {
    return this.applySort(this.players().filter(p => p.isStartingXI));
  }
  get substitutes(): Player[] {
    return this.applySort(this.players().filter(p => !p.isStartingXI));
  }

  applySort(list: Player[]): Player[] {
    const copy = [...list];
    if (this.sortGoals === 'desc') return copy.sort((a, b) => b.goals - a.goals);
    if (this.sortGoals === 'asc')  return copy.sort((a, b) => a.goals - b.goals);
    if (this.sortGames === 'desc') return copy.sort((a, b) => b.caps - a.caps);
    if (this.sortGames === 'asc')  return copy.sort((a, b) => a.caps - b.caps);
    return copy;
  }

  toggleSortGoals() {
    if (this.sortGoals === null)        this.sortGoals = 'desc';
    else if (this.sortGoals === 'desc') this.sortGoals = 'asc';
    else                                this.sortGoals = null;
    this.sortGames = null;
  }
  toggleSortGames() {
    if (this.sortGames === null)        this.sortGames = 'desc';
    else if (this.sortGames === 'desc') this.sortGames = 'asc';
    else                                this.sortGames = null;
    this.sortGoals = null;
  }

  sortIcon(val: 'asc' | 'desc' | null) {
    if (val === 'desc') return 'arrow-down-outline';
    if (val === 'asc')  return 'arrow-up-outline';
    return 'remove-outline';
  }

  goToEdit() { this.navCtrl.navigateForward(`/teams/${this.team()?.id}/edit`); }
  goToNewPlayer() { this.navCtrl.navigateForward('/players/new'); }
  goToPlayer(id: string) { this.navCtrl.navigateForward(`/players/${id}`); }

  async confirmarDelete() {
    const id = this.team()?.id;
    if (!id) return;

    // Impede apagar uma seleção com jogadores associados.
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
      message: 'Esta ação irá remover a seleção permanentemente.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            this.api.deleteTeam(id).subscribe(() => this.navCtrl.navigateBack('/teams'));
          }
        }
      ]
    });
    await alert.present();
  }
}
