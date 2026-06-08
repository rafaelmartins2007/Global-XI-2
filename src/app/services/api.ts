import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Team } from '../models/team';
import { Player } from '../models/player';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'https://69c2f4b67518bf8facbfea83.mockapi.io/api/v1';

  constructor(private http: HttpClient) {}

  // Pedidos CRUD das seleções.
  getTeams() {
    return this.http.get<Team[]>(`${this.base}/Teams`);
  }
  getTeam(id: string) {
    return this.http.get<Team>(`${this.base}/Teams/${id}`);
  }
  createTeam(data: Team) {
    return this.http.post<Team>(`${this.base}/Teams`, data);
  }
  updateTeam(id: string, data: Team) {
    return this.http.put<Team>(`${this.base}/Teams/${id}`, data);
  }
  deleteTeam(id: string) {
    return this.http.delete(`${this.base}/Teams/${id}`);
  }

  // Pedidos CRUD dos jogadores.
  getPlayers() {
    return this.http.get<Player[]>(`${this.base}/Players`);
  }
  getPlayer(id: string) {
    return this.http.get<Player>(`${this.base}/Players/${id}`);
  }
  getPlayersByTeam(teamId: string) {
    return this.http.get<Player[]>(`${this.base}/Players?teamId=${teamId}`);
  }
  createPlayer(data: Player) {
    return this.http.post<Player>(`${this.base}/Players`, data);
  }
  updatePlayer(id: string, data: Player) {
    return this.http.put<Player>(`${this.base}/Players/${id}`, data);
  }
  deletePlayer(id: string) {
    return this.http.delete(`${this.base}/Players/${id}`);
  }
}
