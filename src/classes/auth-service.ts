import { SERVER } from "../constants";
import type { TokenResponse } from "../interfaces/responses";
import type { LoginData, RegisterData } from "../interfaces/user";
import { Http } from "./http";

export class AuthService {
  #http: Http;

  constructor() {
    this.#http = new Http();
  }

  async login(userLogin: LoginData): Promise<void> {
    const resp = await this.#http.post<TokenResponse, LoginData>(
      `${SERVER}/auth/login`,
      userLogin
    );
    localStorage.setItem("token", resp.accessToken);
  }

  async register(userInfo: RegisterData): Promise<void> {
    await this.#http.post<unknown, RegisterData>(
      `${SERVER}/auth/register`,
      userInfo
    );
  }

  async checkToken(): Promise<void> {
    await this.#http.get<null>(`${SERVER}/auth/validate`);
  }

  logout(): void {
    localStorage.removeItem("token");
  }
}
