import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonButton, IonList, IonItem, IonInput, IonSelect,
  IonSelectOption, IonToggle, IonSpinner } from '@ionic/angular/standalone';
import { ApiService } from '../../../services/api';
import { Player } from '../../../models/player';
import { Team } from '../../../models/team';

@Component({
  selector: 'app-player-form',
  templateUrl: './player-form.page.html',
  styleUrls: ['./player-form.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonButton, IonList, IonItem, IonInput, IonSelect, IonSelectOption,
    IonToggle, IonSpinner,
  ],
})
export class PlayerFormPage implements OnInit {
  id: string | null = null;
  loading = signal(false);

  player = signal<Player>({
    name: '', position: '', number: 0, teamId: '',
    isStartingXI: false, fotoUrl: '', birthDate: '',
    club: '', caps: 0, goals: 0
  });

  teams = signal<Team[]>([]);
  posicoes = ['GR', 'DD', 'DC', 'DE', 'MD', 'MC', 'ME', 'AD', 'AC', 'AE', 'PL'];

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {}

  ngOnInit() {
    this.api.getTeams().subscribe(t => this.teams.set(t));
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.api.getPlayer(this.id).subscribe(p => this.player.set(p));
    }
  }

  set(field: Partial<Player>) {
    this.player.set({ ...this.player(), ...field });
  }

  // Calcula a idade a partir de uma data de nascimento
  private calcularIdade(birthDate: string): number {
    const hoje = new Date();
    const nascimento = new Date(birthDate);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) idade--;
    return idade;
  }

  // Validações dos campos do jogador
  private async validar(): Promise<boolean> {
    const p = this.player();

    // Validação: campos obrigatórios não podem estar vazios
    if (!p.name.trim() || !p.position.trim() || !p.number || !p.teamId) {
      const alert = await this.alertCtrl.create({
        header: 'Campos obrigatórios',
        message: 'Nome, Posição, Número de camisola e Seleção são obrigatórios.',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    // Validação: número de camisola entre 1 e 99
    if (p.number < 1 || p.number > 99) {
      const alert = await this.alertCtrl.create({
        header: 'Número inválido',
        message: 'O número de camisola tem de ser entre 1 e 99.',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    // Validação: golos e caps não podem ser negativos
    if (p.goals < 0 || p.caps < 0) {
      const alert = await this.alertCtrl.create({
        header: 'Valores inválidos',
        message: 'Os golos e caps não podem ser negativos.',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    // Validação: idade entre 15 e 45 anos (se data preenchida)
    if (p.birthDate) {
      const idade = this.calcularIdade(p.birthDate);
      if (idade < 15 || idade > 45) {
        const alert = await this.alertCtrl.create({
          header: 'Idade inválida',
          message: 'O jogador tem de ter entre 15 e 45 anos.',
          buttons: ['OK']
        });
        await alert.present();
        return false;
      }
    }

    // Validação: URL da foto tem de começar por http (se preenchida)
    if (p.fotoUrl && !p.fotoUrl.trim().startsWith('http')) {
      const alert = await this.alertCtrl.create({
        header: 'URL inválido',
        message: 'O URL da foto tem de começar por "http".',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    return true;
  }

  async onSubmit() {
    // Executar validações básicas antes de continuar
    const valido = await this.validar();
    if (!valido) return;

    const p = this.player();

    this.api.getPlayersByTeam(p.teamId).subscribe(async (jogadores) => {
      // Validação: número de camisola duplicado na mesma seleção (ignora o próprio ao editar)
      const semEsteJogador = jogadores.filter(j => j.id !== this.id);
      const numeroDuplicado = semEsteJogador.some(j => j.number === p.number);

      if (numeroDuplicado) {
        const alert = await this.alertCtrl.create({
          header: 'Número duplicado',
          message: `Já existe um jogador com o número ${p.number} nesta seleção.`,
          buttons: ['OK']
        });
        await alert.present();
        return;
      }

      // Validação: máximo de 11 titulares por seleção (ignora o próprio ao editar)
      if (p.isStartingXI) {
        const titulares = semEsteJogador.filter(j => j.isStartingXI);
        if (titulares.length >= 11) {
          const alert = await this.alertCtrl.create({
            header: 'Titulares completos',
            message: 'Esta seleção já tem 11 titulares. Remove um titular antes de adicionar outro.',
            buttons: ['OK']
          });
          await alert.present();
          return;
        }
      }

      this.loading.set(true);
      const action = this.id
        ? this.api.updatePlayer(this.id, p)
        : this.api.createPlayer(p);

      action.subscribe(() => {
        this.loading.set(false);
        this.navCtrl.navigateBack('/players');
      });
    });
  }

  onCancel() { this.navCtrl.navigateBack('/players'); }
}