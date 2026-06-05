import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavController, AlertController, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonButton, IonList, IonItem, IonInput, IonSelect,
  IonSelectOption, IonSpinner } from '@ionic/angular/standalone';
import { ApiService } from '../../../services/api';
import { Team } from '../../../models/team';

@Component({
  selector: 'app-team-form',
  templateUrl: './team-form.page.html',
  styleUrls: ['./team-form.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonButton, IonList, IonItem, IonInput, IonSelect, IonSelectOption, IonSpinner,
  ],
})
export class TeamFormPage implements OnInit {
  id: string | null = null;
  loading = signal(false);

  team = signal<Team>({
    country: '', confederation: '', coach: '', fifaRanking: 0, flagUrl: ''
  });

  confederacoes = ['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC'];

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
  ) {}

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.api.getTeam(this.id).subscribe(t => this.team.set(t));
    }
  }

  set(field: Partial<Team>) {
    this.team.set({ ...this.team(), ...field });
  }

  // Validação: campos obrigatórios, ranking e URL
  private async validar(): Promise<boolean> {
    const t = this.team();

    // Validação: campos obrigatórios não podem estar vazios
    if (!t.country.trim() || !t.confederation.trim() || !t.coach.trim() || !t.fifaRanking) {
      const alert = await this.alertCtrl.create({
        header: 'Campos obrigatórios',
        message: 'País, Confederação, Selecionador e Ranking FIFA são obrigatórios.',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    // Validação: ranking FIFA entre 1 e 211
    if (t.fifaRanking < 1 || t.fifaRanking > 211) {
      const alert = await this.alertCtrl.create({
        header: 'Ranking inválido',
        message: 'O ranking FIFA tem de ser um valor entre 1 e 211.',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    // Validação: URL da bandeira tem de começar por http (se preenchida)
    if (t.flagUrl && !t.flagUrl.trim().startsWith('http')) {
      const alert = await this.alertCtrl.create({
        header: 'URL inválido',
        message: 'O URL da bandeira tem de começar por "http".',
        buttons: ['OK']
      });
      await alert.present();
      return false;
    }

    return true;
  }

  async onSubmit() {
    // Executar validações antes de continuar
    const valido = await this.validar();
    if (!valido) return;

    // Validação: nome duplicado (ignora a própria equipa ao editar)
    this.api.getTeams().subscribe(async (teams) => {
      const nomesExistentes = teams.filter(t => t.id !== this.id);
      const duplicado = nomesExistentes.some(
        t => t.country.trim().toLowerCase() === this.team().country.trim().toLowerCase()
      );

      if (duplicado) {
        const alert = await this.alertCtrl.create({
          header: 'Nome duplicado',
          message: `Já existe uma seleção com o nome "${this.team().country}". Escolhe um nome diferente.`,
          buttons: ['OK']
        });
        await alert.present();
        return;
      }

      this.loading.set(true);
      const action = this.id
        ? this.api.updateTeam(this.id, this.team())
        : this.api.createTeam(this.team());

      action.subscribe(() => {
        this.loading.set(false);
        this.navCtrl.navigateBack('/teams');
      });
    });
  }

  onCancel() { this.navCtrl.navigateBack('/teams'); }
}