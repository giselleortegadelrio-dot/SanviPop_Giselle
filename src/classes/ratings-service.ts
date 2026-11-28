import { SERVER } from "../constants";
import type { Rating, RatingInsert } from "../interfaces/rating";
import type {
  RatingsResponse,
  SingleRatingResponse,
} from "../interfaces/responses";
import { Http } from "./http";

export class RatingsService {
  #http: Http;

  constructor() {
    this.#http = new Http();
  }

  /**
   * Obtiene las valoraciones recibidas por un usuario.
   * @param id Id del usuario. Si no se indica, se obtienen las del usuario autenticado.
   */
  async getByUser(id?: number): Promise<Rating[]> {
    const resp = await this.#http.get<RatingsResponse>(
      `${SERVER}/ratings/user/${id ?? "me"}`
    );
    // Este endpoint devuelve rutas relativas en user.photo que deben resolverse contra SERVER
    return resp.ratings.map(rating => ({
      ...rating,
      user: {
        ...rating.user,
        photo:
          rating.user.photo.startsWith("http") ||
          rating.user.photo.startsWith("data:")
            ? rating.user.photo
            : `${SERVER}/${rating.user.photo.replace(/^\/+/, "")}`,
      },
    }));
  }

  /**
   * Envía la valoración de una transacción.
   * @param rating Puntuación, comentario e id del producto.
   */
  async post(rating: RatingInsert): Promise<void> {
    await this.#http.post<SingleRatingResponse, RatingInsert>(
      `${SERVER}/ratings`,
      rating
    );
  }
}
