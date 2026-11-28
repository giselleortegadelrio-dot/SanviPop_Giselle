import { SERVER } from "../constants";
import type { Product, ProductInsert } from "../interfaces/product";
import type {
  ProductsResponse,
  SingleProductResponse,
} from "../interfaces/responses";
import { Http } from "./http";

export class ProductsService {
  #http: Http;

  constructor() {
    this.#http = new Http();
  }

  async getAll(
    page: number,
    search: string,
    sort: string,
    user: string | null,
    status: string | null
  ): Promise<ProductsResponse> {
    const params = new URLSearchParams({ page: String(page), search, sort });
    if (user) params.append("user", user);
    if (status) params.append("status", status);

    return await this.#http.get<ProductsResponse>(
      `${SERVER}/products?${params.toString()}`
    );
  }

  async post(product: ProductInsert): Promise<Product> {
    const resp = await this.#http.post<SingleProductResponse, ProductInsert>(
      `${SERVER}/products`,
      product
    );
    return resp.product;
  }

  async get(id: number): Promise<Product> {
    const resp = await this.#http.get<SingleProductResponse>(
      `${SERVER}/products/${id}`
    );
    return resp.product;
  }

  async buy(id: number): Promise<void> {
    await this.#http.put<null, null>(`${SERVER}/products/${id}/buy`);
  }

  async addBookmark(id: number): Promise<void> {
    await this.#http.post<null, null>(`${SERVER}/products/${id}/bookmarks`);
  }

  async removeBookmark(id: number): Promise<void> {
    await this.#http.delete<null>(`${SERVER}/products/${id}/bookmarks`);
  }

  async delete(id: number): Promise<void> {
    await this.#http.delete<null>(`${SERVER}/products/${id}`);
  }
}
