import { SERVER } from "../constants";
import type { PhotoResponse, UserResponse } from "../interfaces/responses";
import type {
  User,
  UserPasswordEdit,
  UserPhotoEdit,
  UserProfileEdit,
} from "../interfaces/user";
import { Http } from "./http";

export class UserService {
  #http: Http;

  constructor() {
    this.#http = new Http();
  }

  async getProfile(id?: number): Promise<User> {
    const resp = await this.#http.get<UserResponse>(
      `${SERVER}/users/${id ?? "me"}`
    );
    return resp.user;
  }

  async saveProfile(name: string, email: string): Promise<void> {
    await this.#http.put<null, UserProfileEdit>(`${SERVER}/users/me`, {
      name,
      email,
    });
  }

  async savePhoto(photo: string): Promise<string> {
    const resp = await this.#http.put<PhotoResponse, UserPhotoEdit>(
      `${SERVER}/users/me/photo`,
      { photo }
    );
    return resp.photo;
  }

  async savePassword(password: string): Promise<void> {
    await this.#http.put<null, UserPasswordEdit>(
      `${SERVER}/users/me/password`,
      { password }
    );
  }
}
