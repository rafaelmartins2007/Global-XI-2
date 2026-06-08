import { Component, OnInit, signal } from '@angular/core';
import {
  NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonAvatar, IonLabel, IonButton, IonIcon, IonFab, IonFabButton,
  IonBadge, IonSpinner, IonSearchbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, trashOutline, arrowUpOutline, arrowDownOutline, removeOutline } from 'ionicons/icons';
import { ApiService } from '../../../services/api';
import { Player } from '../../../models/player';
import { Team } from '../../../models/team';
import { AgePipe } from '../../../pipes/age.pipe';
import { FormsModule } from '@angular/forms';
import { ViewWillEnter } from '@ionic/angular';

@Component({
  selector: 'app-player-list',
  templateUrl: './player-list.page.html',
  styleUrls: ['./player-list.page.scss'],
  standalone: true,
  imports: [
    FormsModule, AgePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonAvatar,
    IonLabel, IonButton, IonIcon, IonFab, IonFabButton, IonBadge,
    IonSpinner, IonSearchbar,
  ],
})
export class PlayerListPage implements OnInit, ViewWillEnter {
  players = signal<Player[]>([]);
  teams: { [id: string]: Team } = {};
  loading = signal(true);
  searchTerm = '';

  sortGoals: 'asc' | 'desc' | null = null;
  sortGames: 'asc' | 'desc' | null = null;

  constructor(
    private api: ApiService,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ addOutline, createOutline, trashOutline, arrowUpOutline, arrowDownOutline, removeOutline });
  }

  ngOnInit() {
    this.getAllPlayers();
    this.api.getTeams().subscribe(teams => {
      teams.forEach(t => this.teams[t.id!] = t);
    });
  }

  ionViewWillEnter() {
    this.getAllPlayers();
  }

  getAllPlayers() {
    this.loading.set(true);
    this.api.getPlayers().subscribe(players => {
      this.players.set(players);
      this.loading.set(false);
    });
  }

  // Aplica pesquisa e ordenação à lista de jogadores.
  get filteredPlayers(): Player[] {
    let list = [...this.players()];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.position.toLowerCase().includes(term) ||
        (this.teams[p.teamId]?.country ?? '').toLowerCase().includes(term)
      );
    }
    if (this.sortGoals === 'desc') list.sort((a, b) => b.goals - a.goals);
    else if (this.sortGoals === 'asc') list.sort((a, b) => a.goals - b.goals);
    else if (this.sortGames === 'desc') list.sort((a, b) => b.caps - a.caps);
    else if (this.sortGames === 'asc') list.sort((a, b) => a.caps - b.caps);
    return list;
  }

  toggleSortGoals() {
    if (this.sortGoals === null) this.sortGoals = 'desc';
    else if (this.sortGoals === 'desc') this.sortGoals = 'asc';
    else this.sortGoals = null;
    this.sortGames = null;
  }
  toggleSortGames() {
    if (this.sortGames === null) this.sortGames = 'desc';
    else if (this.sortGames === 'desc') this.sortGames = 'asc';
    else this.sortGames = null;
    this.sortGoals = null;
  }
  sortIcon(val: 'asc' | 'desc' | null) {
    if (val === 'desc') return 'arrow-down-outline';
    if (val === 'asc') return 'arrow-up-outline';
    return 'remove-outline';
  }

  goToDetail(id: string) { this.navCtrl.navigateForward(`/players/${id}`); }
  goToEdit(id: string) { this.navCtrl.navigateForward(`/players/${id}/edit`); }
  goToNew() { this.navCtrl.navigateForward('/players/new'); }

  async confirmarDelete(id: string) {
    const alert = await this.alertCtrl.create({
      header: 'Remover Jogador',
      message: 'Tens a certeza que queres remover este jogador?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            this.api.deletePlayer(id).subscribe(() => this.getAllPlayers());
          }
        }
      ]
    });
    await alert.present();
  }
}
