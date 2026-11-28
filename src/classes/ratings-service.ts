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

  async getByUser(id?: number): Promise<Rating[]> {
    const resp = await this.#http.get<RatingsResponse>(
      `${SERVER}/ratings/user/${id ?? "me"}`
    );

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

  async post(rating: RatingInsert): Promise<void> {
    await this.#http.post<SingleRatingResponse, RatingInsert>(
      `${SERVER}/ratings`,
      rating
    );
  }
}
