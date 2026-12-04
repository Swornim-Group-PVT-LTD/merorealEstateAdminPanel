"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { MdArrowBack, MdArrowForward, MdImage, MdLocationOn, MdOutlineApartment, MdUpload, MdClose } from "react-icons/md";
import BASE_URL from "../../urlConfig/urlConfig";
import styles from "./propertyForm.module.css";

const statuses = ["Sale", "Sold", "On Lease", "Leased", "On Rent", "Buy", "Under Management"];
const imageTypes = ["image/jpeg", "image/png"];
const maxImages = 20;

async function readList(path, signal) {
  const response = await fetch(`${BASE_URL}/${path}`, { signal });
  if (!response.ok) throw new Error("Could not load listing information.");
  return response.json();
}

function Photo({ file, className }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);

  // Local previews use object URLs.
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img className={className} src={url} alt="" /> : null;
}

function Field({ name, label, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children}
    </div>
  );
}

export default function ProductPage() {
  const router = useRouter();
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [catalogue, setCatalogue] = useState({ products: [], categories: [], subcategories: [] });
  const [loadState, setLoadState] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("0");
  const [cover, setCover] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      readList("Product/ProductList", controller.signal),
      readList("MenuCategory/CategoryList", controller.signal),
      readList("MenuSubCategory/SubCategoryList", controller.signal),
    ]).then(([products, categories, subcategories]) => {
      const highest = products.reduce((max, item) => {
        const productCode = String(item.productCode ?? "");
        return /^\d+$/.test(productCode) ? Math.max(max, Number(productCode)) : max;
      }, 0);
      setCode((current) => current || String(highest + 1).padStart(3, "0"));
      setCatalogue({ products, categories, subcategories });
      setLoadState("ready");
    }).catch((failure) => {
      if (failure.name !== "AbortError") setLoadState("failed");
    });
    return () => controller.abort();
  }, [retry]);

  const subcategories = catalogue.subcategories.filter((item) => (item.categoryID ?? item.categoryId) === categoryId);
  const category = catalogue.categories.find((item) => item.id === categoryId);

  function selectPhotos(event, isCover) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length) return;
    if (files.some((file) => !imageTypes.includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError("Choose JPG or PNG images up to 10 MB each.");
      return;
    }
    if (!isCover && gallery.length + files.length > maxImages) {
      setError("You can upload up to 20 gallery photos.");
      return;
    }
    setError("");
    if (isCover) setCover(files[0]);
    else setGallery((current) => [...current, ...files]);
  }

  async function publish(event) {
    event.preventDefault();
    if (submitting.current) return;

    const { token } = parseCookies();
    const data = new FormData(event.currentTarget);
    if (!token) return setError("Sign in as an administrator to publish a property.");
    if (!name.trim()) return setError("Enter a property name.");
    if (!gallery.length) return setError("Add at least one gallery photo before publishing.");
    if (catalogue.products.some((item) => String(item.productCode) === code)) {
      return setError("That property code is already in use.");
    }

    for (const [key, value] of Array.from(data)) {
      if (value === "") data.delete(key);
    }
    data.set("ProductName", name.trim());
    if (cover) data.set("ThumbnailImg", cover);
    gallery.forEach((file, index) => data.append(`ProductFiles[ImgFile][${index}]`, file));

    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`${BASE_URL}/Product/CreateProduct`, {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        body: data,
      });
      if (response.status === 401) throw new Error("Your session has expired. Sign in again to publish.");
      if (response.status === 403) throw new Error("Only administrators can publish properties.");
      const result = await response.json().catch(() => ({}));
      if (response.status === 422) throw new Error(result.message || "Check the listing details and try again.");
      if (!response.ok || result.status === false) throw new Error("The API could not publish this property. Try again.");
      router.push("/dashboard/products/productList");
    } catch (failure) {
      setError(failure.message);
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <Link href="/dashboard/products/productList"><MdArrowBack aria-hidden="true" /> Property listings</Link>
      </div>
      {loadState === "failed" && (
        <div className={styles.alert} role="alert">
          <span>Could not load categories or existing properties.</span>
          <button type="button" onClick={() => { setLoadState("loading"); setRetry((value) => value + 1); }}>Retry</button>
        </div>
      )}

      <form className={styles.layout} onSubmit={publish}>
        <div className={styles.sections}>
          <section className={styles.card} aria-labelledby="listing-details">
            <h2 id="listing-details">Listing details</h2>
            <div className={styles.grid}>
              <Field name="ProductName" label="Property name"><input id="ProductName" name="ProductName" placeholder="e.g. Family home in Baluwatar" required maxLength={255} value={name} onChange={(event) => setName(event.target.value)} /></Field>
              <Field name="ProductCode" label="Property code"><input id="ProductCode" name="ProductCode" required inputMode="numeric" pattern="[0-9]{3,}" maxLength={255} value={code} onChange={(event) => setCode(event.target.value)} /></Field>
              <Field name="CategoryId" label="Category">
                <select id="CategoryId" name="CategoryId" required value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setSubCategoryId(""); }}>
                  <option value="">{loadState === "loading" ? "Loading categories…" : "Select category"}</option>
                  {catalogue.categories.map((item) => <option key={item.id} value={item.id}>{item.categoryTitle}</option>)}
                </select>
              </Field>
              <Field name="SubCategoryId" label="Subcategory">
                <select id="SubCategoryId" name="SubCategoryId" disabled={!subcategories.length} required={subcategories.length > 0} value={subCategoryId} onChange={(event) => setSubCategoryId(event.target.value)}>
                  <option value="">{categoryId && !subcategories.length ? "No subcategories" : "Select subcategory"}</option>
                  {subcategories.map((item) => <option key={item.id} value={item.id}>{item.subCategoryTitle}</option>)}
                </select>
              </Field>
              <Field name="PropertyStatus" label="Property status">
                <select id="PropertyStatus" name="PropertyStatus" value={status} onChange={(event) => setStatus(event.target.value)}>
                  {statuses.map((label, index) => <option key={label} value={index}>{label}</option>)}
                </select>
              </Field>
              <Field name="Price" label="Price (NPR)"><input id="Price" name="Price" type="number" min="0" step="any" placeholder="0" value={price} onChange={(event) => setPrice(event.target.value)} /></Field>
              <div className={styles.wide}>
                <Field name="Address" label="Address"><input id="Address" name="Address" placeholder="Street, neighborhood, city" value={address} onChange={(event) => setAddress(event.target.value)} /></Field>
              </div>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="listing-photos">
            <div className={styles.sectionHeading}><h2 id="listing-photos">Photos</h2><p>JPG or PNG · Up to 10 MB per image</p></div>
            <div className={styles.grid}>
              <label className={styles.upload}>
                <input type="file" accept="image/jpeg,image/png" onChange={(event) => selectPhotos(event, true)} />
                <MdImage aria-hidden="true" /><strong>{cover ? "Replace cover photo" : "Choose cover photo"}</strong>
                <span>{cover ? cover.name : "Shown first on the listing"}</span>
              </label>
              <label className={styles.upload}>
                <input type="file" multiple accept="image/jpeg,image/png" onChange={(event) => selectPhotos(event, false)} />
                <MdUpload aria-hidden="true" /><strong>Add gallery photos</strong>
                <span>{gallery.length} of {maxImages} selected</span>
              </label>
            </div>
            {gallery.length > 0 && <ul className={styles.gallery}>
              {gallery.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`}>
                <Photo file={file} />
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setGallery((items) => items.filter((_, position) => position !== index))}><MdClose aria-hidden="true" /></button>
              </li>)}
            </ul>}
          </section>

          <section className={styles.card} aria-labelledby="listing-features">
            <h2 id="listing-features">Features and description</h2>
            <div className={styles.features}>
              {[["RoomCount", "Rooms"], ["BathRoomCount", "Bathrooms"], ["ParkingCount", "Parking spaces"], ["Area", "Area"]].map(([key, label]) => (
                <Field key={key} name={key} label={label}><input id={key} name={key} type="number" min="0" step={key === "Area" ? "any" : "1"} placeholder="0" /></Field>
              ))}
            </div>
            <div className={styles.grid}>
              <Field name="MapLink" label="Map URL"><input id="MapLink" name="MapLink" type="url" placeholder="https://" /></Field>
              <Field name="VideoLink" label="Video URL"><input id="VideoLink" name="VideoLink" type="url" placeholder="https://" /></Field>
              <div className={styles.wide}><Field name="Description" label="Summary"><textarea id="Description" name="Description" rows={3} placeholder="Describe the property in a few sentences." /></Field></div>
              <div className={styles.wide}><Field name="Details" label="Additional details"><textarea id="Details" name="Details" rows={4} placeholder="Add amenities, nearby landmarks, or other useful details." /></Field></div>
            </div>
          </section>
        </div>

        <aside className={styles.sidebar}>
          <section className={styles.preview} aria-labelledby="listing-preview">
            <h2 id="listing-preview">Listing preview</h2>
            <div className={styles.previewImage}>
              {cover || gallery[0] ? <Photo file={cover || gallery[0]} /> : <div><MdOutlineApartment aria-hidden="true" /><span>Your photo appears here</span></div>}
            </div>
            <div className={styles.previewBody}>
              <span className={styles.status}>{statuses[Number(status)]}</span>
              <h3>{name.trim() || "Property name"}</h3>
              <p className={styles.location}><MdLocationOn aria-hidden="true" /> {address.trim() || "Property address"}</p>
              <div className={styles.previewBottom}>
                <span>{price !== "" ? `NPR ${Number(price).toLocaleString("en-NP")}` : "Price pending"}</span>
                {category && <span>{category.categoryTitle}</span>}
              </div>
            </div>
          </section>
          <div className={styles.actions}>
            {error && <p className={styles.alert} role="alert">{error}</p>}
            <button className={styles.publish} type="submit" disabled={pending || loadState !== "ready"}>
              {pending ? "Publishing…" : "Publish property"} <MdArrowForward aria-hidden="true" />
            </button>
            <Link href="/dashboard/products/productList">Cancel</Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
