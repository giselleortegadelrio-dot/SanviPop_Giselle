import { AuthService } from "./classes/auth-service";
import { ErrorUtils } from "./classes/error-utils";
import { Formatters } from "./classes/formatters";
import { RatingsService } from "./classes/ratings-service";
import { UserService } from "./classes/user-service";
import type { Rating } from "./interfaces/rating";
import type { User } from "./interfaces/user";

const authService = new AuthService();
const ratingsService = new RatingsService();
const userService = new UserService();

const userProfileLink = document.getElementById(
  "userProfileLink"
) as HTMLAnchorElement;
const userPhoto = document.getElementById("userPhoto") as HTMLImageElement;
const userName = document.getElementById("userName") as HTMLHeadingElement;
const userEmail = document.getElementById("userEmail") as HTMLElement;
const averageStars = document.getElementById("averageStars") as HTMLDivElement;
const ratingSummary = document.getElementById(
  "ratingSummary"
) as HTMLDivElement;
const emptyRatings = document.getElementById("emptyRatings") as HTMLDivElement;
const ratingsContainer = document.getElementById(
  "ratingsContainer"
) as HTMLDivElement;
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;
const logoutLink = document.getElementById("logout") as HTMLAnchorElement;

// Si la URL trae un id (ratings.html?id=3) se muestran sus valoraciones; si no, las propias
const idParam = new URLSearchParams(location.search).get("id");
const userId = idParam ? Number(idParam) : undefined;

/**
 * Formatea una puntuación numérica como cadena de estrellas sobre 5.
 * @param score Puntuación entre 0 y 5.
 */
function formatStars(score: number): string {
  const filled = Math.max(0, Math.min(5, Math.round(score)));
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}

/**
 * Muestra la cabecera con los datos del usuario y su resumen de valoraciones.
 * @param user Usuario cuyas valoraciones se consultan.
 * @param ratings Lista de valoraciones recibidas.
 */
function showUserSummary(user: User, ratings: Rating[]): void {
  document.title = `${user.name} — Ratings | SanviPop`;
  userProfileLink.href = user.me
    ? "profile.html"
    : `profile.html?id=${user.id}`;
  userPhoto.src = user.photo;
  userPhoto.alt = user.name;
  userPhoto.classList.remove("d-none");
  userName.textContent = user.name;
  userEmail.textContent = user.email;

  const count = ratings.length;
  const label = count === 1 ? "review" : "reviews";

  if (count === 0) {
    averageStars.textContent = formatStars(0);
    ratingSummary.textContent = "0 reviews";
    return;
  }

  const total = ratings.reduce((sum, item) => sum + item.rating, 0);
  const average = total / count;
  averageStars.textContent = formatStars(average);
  ratingSummary.textContent = `${average.toFixed(1)} / 5 (${count} ${label})`;
}

/**
 * Crea la tarjeta de una valoración a partir de la plantilla HTML.
 * @param rating Valoración recibida por el usuario.
 */
function createRatingCard(rating: Rating): DocumentFragment {
  const fragment = ratingTemplate.content.cloneNode(true) as DocumentFragment;

  const userLink = fragment.querySelector(
    ".rating-user-link"
  ) as HTMLAnchorElement;
  const photo = fragment.querySelector(".rating-photo") as HTMLImageElement;
  const name = fragment.querySelector(".rating-name") as HTMLAnchorElement;
  const email = fragment.querySelector(".rating-email") as HTMLElement;
  const stars = fragment.querySelector(".rating-stars") as HTMLSpanElement;
  const scoreBadge = fragment.querySelector(".rating-score") as HTMLSpanElement;
  const comment = fragment.querySelector(
    ".rating-comment"
  ) as HTMLParagraphElement;
  const productLink = fragment.querySelector(
    ".rating-product"
  ) as HTMLAnchorElement;
  const productPrice = fragment.querySelector(
    ".rating-product-price"
  ) as HTMLSpanElement;

  const profileUrl = `profile.html?id=${rating.user.id}`;
  userLink.href = profileUrl;
  photo.src = rating.user.photo;
  photo.alt = rating.user.name;
  name.href = profileUrl;
  name.textContent = rating.user.name;
  email.textContent = rating.user.email;

  stars.textContent = formatStars(rating.rating);
  scoreBadge.textContent = `${rating.rating} / 5`;
  comment.textContent = `"${rating.comment}"`;

  productLink.href = `product-detail.html?id=${rating.product.id}`;
  productLink.textContent = rating.product.title;
  productPrice.textContent = Formatters.price.format(rating.product.price);

  return fragment;
}

/**
 * Renderiza la lista de valoraciones o el aviso de lista vacía.
 * @param ratings Valoraciones recibidas por el usuario.
 */
function showRatings(ratings: Rating[]): void {
  emptyRatings.classList.toggle("d-none", ratings.length > 0);
  ratingsContainer.replaceChildren(
    ...ratings.map(rating => createRatingCard(rating))
  );
}

logoutLink.addEventListener("click", (event: Event): void => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html");
});

/** Comprueba la sesión, valida el parámetro id y carga las valoraciones. */
async function init(): Promise<void> {
  try {
    await authService.checkToken();
  } catch {
    location.assign("login.html");
    return;
  }

  if (userId !== undefined && (!Number.isInteger(userId) || userId <= 0)) {
    alert("Invalid user ID");
    location.assign("index.html");
    return;
  }

  try {
    const [user, ratings] = await Promise.all([
      userService.getProfile(userId),
      ratingsService.getByUser(userId),
    ]);
    showUserSummary(user, ratings);
    showRatings(ratings);
  } catch (error) {
    alert(ErrorUtils.getMessage(error, "Could not load the user ratings"));
    location.assign("index.html");
  }
}

init().catch(console.error);
