import { AuthService } from "./classes/auth-service";
import { ProductsService } from "./classes/products-service";
import type { Product } from "./interfaces/product";
import { Formatters } from "./classes/formatters";

const authService = new AuthService();
const productsService = new ProductsService();

const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const searchInput = searchForm.elements.namedItem("search") as HTMLInputElement;
const orderSelect = searchForm.elements.namedItem("order") as HTMLSelectElement;
const filterInfo = document.getElementById("filterInfo") as HTMLDivElement;
const productsContainer = document.getElementById(
  "productsContainer"
) as HTMLDivElement;
const productTemplate = document.getElementById(
  "productTemplate"
) as HTMLTemplateElement;
const loadMoreButton = document.getElementById("loadMore") as HTMLButtonElement;
const logoutLink = document.getElementById("logout") as HTMLAnchorElement;

const urlParams = new URLSearchParams(location.search);
const userFilter = urlParams.get("user");
const statusFilter = urlParams.get("status");

let page = 1;
let search = "";
let sort = "distance";

function createProductCard(product: Product): DocumentFragment {
  const fragment = productTemplate.content.cloneNode(true) as DocumentFragment;

  const card = fragment.querySelector(".col") as HTMLDivElement;
  const imageLink = fragment.querySelector(
    ".product-img-link"
  ) as HTMLAnchorElement;
  const image = fragment.querySelector(".card-img-top") as HTMLImageElement;
  const category = fragment.querySelector(".badge") as HTMLSpanElement;
  const price = fragment.querySelector(".fs-5") as HTMLSpanElement;
  const title = fragment.querySelector(".card-title") as HTMLAnchorElement;
  const description = fragment.querySelector(
    ".card-text"
  ) as HTMLParagraphElement;
  const avatarLink = fragment.querySelector(
    ".avatar-link"
  ) as HTMLAnchorElement;
  const avatar = fragment.querySelector(".avatar-link img") as HTMLImageElement;
  const ownerName = fragment.querySelector(".name") as HTMLAnchorElement;
  const date = fragment.querySelector("small.text-muted") as HTMLElement;
  const deleteButton = fragment.querySelector(".delete") as HTMLButtonElement;
  const views = fragment.querySelector(".views") as HTMLSpanElement;
  const distance = fragment.querySelector(".distance") as HTMLElement;

  const productUrl = `product-detail.html?id=${product.id}`;
  const ownerUrl = `profile.html?id=${product.owner.id}`;

  imageLink.href = productUrl;
  image.src = product.mainPhoto;
  image.alt = product.title;
  category.textContent = product.category.name;
  price.textContent = Formatters.price.format(product.price);
  title.href = productUrl;
  title.textContent = product.title;
  description.textContent = product.description;
  avatarLink.href = ownerUrl;
  avatar.src = product.owner.photo;
  avatar.alt = product.owner.name;
  ownerName.href = ownerUrl;
  ownerName.textContent = product.owner.name;
  date.textContent = Formatters.date.format(new Date(product.datePublished));
  views.textContent = String(product.numVisits);
  distance.textContent = `${Formatters.distance.format(product.distance)} km`;

  if (product.mine) {
    deleteButton.addEventListener("click", async (): Promise<void> => {
      if (!confirm(`Do you want to delete "${product.title}"?`)) return;

      try {
        await productsService.delete(product.id);
        card.remove();
      } catch (error) {
        console.error(error);
        alert("Could not delete the product");
      }
    });
  } else {
    deleteButton.classList.add("d-none");
  }

  return fragment;
}

function updateFilterInfo(): void {
  const filter = search ? `Filtered by "${search}"` : "Showing all products";
  filterInfo.textContent = `${filter}. Sorted by ${sort}.`;
}

async function loadProducts(): Promise<void> {
  try {
    const resp = await productsService.getAll(
      page,
      search,
      sort,
      userFilter,
      statusFilter
    );

    if (page === 1) productsContainer.replaceChildren();
    productsContainer.append(
      ...resp.products.map(product => createProductCard(product))
    );

    loadMoreButton.classList.toggle("d-none", page >= resp.total_pages);
  } catch (error) {
    console.error(error);
    alert("Could not load the products");
  }
}

searchForm.addEventListener("submit", async (event: Event): Promise<void> => {
  event.preventDefault();
  search = searchInput.value.trim();
  sort = orderSelect.value;
  page = 1;
  updateFilterInfo();
  await loadProducts();
});

loadMoreButton.addEventListener("click", async (): Promise<void> => {
  page++;
  await loadProducts();
});

logoutLink.addEventListener("click", (event: Event): void => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html");
});

async function init(): Promise<void> {
  try {
    await authService.checkToken();
  } catch {
    location.assign("login.html");
    return;
  }
  await loadProducts();
}

init().catch(console.error);
