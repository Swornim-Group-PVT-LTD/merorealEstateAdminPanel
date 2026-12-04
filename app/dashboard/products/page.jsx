"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MdArrowBack, MdCheck, MdClose, MdOutlineAddPhotoAlternate, MdOutlineHomeWork,
  MdOutlineImage, MdOutlinePlace, MdOutlineSquareFoot, MdOutlineSubject,
} from "react-icons/md";
import apiFetch from "../../urlConfig/apiFetch";
import BASE_URL from "../../urlConfig/urlConfig";
import styles from "./property-form.module.css";

const initialFields = {
  ProductCode: "",
  ProductName: "",
  CategoryId: "",
  SubCategoryId: "",
  Price: "",
  Address: "",
  MapLink: "",
  VideoLink: "",
  Description: "",
  Details: "",
  RoomCount: "",
  BathRoomCount: "",
  ParkingCount: "",
  PropertyStatus: "",
  Area: "",
  Status: true,
  Deleted: false,
};

const propertyStatuses = ["Sale", "Sold", "On Lease", "Leased", "On Rent", "Buy", "Under Management"];

async function getList(path, signal) {
  const response = await apiFetch(`${BASE_URL}/${path}`, { signal });
  if (!response.ok) throw new Error("Unable to load listing information.");
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error("Unexpected listing information.");
  return records;
}

function FormSection({ id, title, icon: Icon, children }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div className={styles.sectionHeading}>
        <span className={styles.sectionIcon}><Icon aria-hidden="true" /></span>
        <h2 id={id}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function PhotoPreview({ file, onRemove }) {
  const [source, setSource] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <figure className={styles.photo}>
      {/* Local file previews use object URLs. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {source && <img src={source} alt="" />}
      <figcaption title={file.name}>{file.name}</figcaption>
      <button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove}>
        <MdClose aria-hidden="true" />
      </button>
    </figure>
  );
}

export default function ProductPage() {
  const router = useRouter();
  const [fields, setFields] = useState(initialFields);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [cover, setCover] = useState(null);
  const [photos, setPhotos] = useState([]);
  const nextPhotoId = useRef(0);
  const [loading, setLoading] = useState(true);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      getList("Product/ProductList", controller.signal),
      getList("MenuCategory/CategoryList", controller.signal),
      getList("MenuSubCategory/SubCategoryList", controller.signal),
    ]).then(([products, categoryList, subcategoryList]) => {
      const maxCode = products.reduce((max, product) => Math.max(max, parseInt(product.productCode, 10) || 0), 0);
      setFields((previous) => ({ ...previous, ProductCode: String(maxCode + 1).padStart(3, "0") }));
      setCategories(categoryList);
      setSubcategories(subcategoryList);
    }).catch(() => {
      if (!controller.signal.aborted) setLookupFailed(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, []);

  function bind(name) {
    return {
      id: name,
      name,
      value: fields[name],
      onChange: (event) => {
        const { value } = event.target;
        setFields((previous) => ({ ...previous, [name]: value }));
      },
    };
  }

  const availableSubcategories = subcategories.filter((item) =>
    (item.categoryID ?? item.categoryId) === fields.CategoryId
  );

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || loading || lookupFailed) return;
    if (!/^\d{3,}$/.test(fields.ProductCode)) {
      setError("A property code could not be assigned.");
      return;
    }
    if (!photos.length) {
      setError("Add at least one gallery photo before saving.");
      document.getElementById("ProductFiles")?.focus();
      return;
    }
    data.set("ProductName", name.trim());
    if (cover) data.set("ThumbnailImg", cover);
    gallery.forEach((file, index) => data.append(`ProductFiles[ImgFile][${index}]`, file));

    setError("");
    setPending(true);
    try {
      const existing = await getList("Product/ProductList");
      if (existing.some((record) => String(record.productCode).padStart(3, "0") === fields.ProductCode)) {
        const maxCode = existing.reduce((max, record) => Math.max(max, parseInt(record.productCode, 10) || 0), 0);
        setFields((previous) => ({ ...previous, ProductCode: String(maxCode + 1).padStart(3, "0") }));
        setError("That listing code was just taken. A new code has been assigned. Save again to continue.");
        return;
      }

      const data = new FormData();
      for (const [key, value] of Object.entries(fields)) data.append(key, value);
      if (cover) data.append("ThumbnailImg", cover);
      photos.forEach(({ file }, index) => data.append(`ProductFiles[ImgFile][${index}]`, file));

      const response = await apiFetch(`${BASE_URL}/Product/CreateProduct`, { method: "POST", body: data });
      if (!response.ok) {
        setError("The property could not be saved. Check your entries and try again.");
        return;
      }
      router.push("/dashboard/products/productList");
    } catch {
      setError("Unable to reach the server. Try saving again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h1>Add property</h1>
          <p>Enter the listing details and add photos before saving.</p>
        </div>
        <Link href="/dashboard/products/productList"><MdArrowBack aria-hidden="true" /> Property listings</Link>
      </header>

      <form onSubmit={handleSubmit} className={styles.form} aria-label="New property">
        {lookupFailed && <p className={styles.error} role="alert">Listing codes and categories could not be loaded. Refresh the page to retry.</p>}
        <div className={styles.columns}>
          <div className={styles.stack}>
            <FormSection id="listing-essentials" title="Listing essentials" icon={MdOutlineHomeWork}>
              <div className={styles.fields}>
                <label className={styles.wide}>Property name <span aria-hidden="true">*</span><input {...bind("ProductName")} placeholder="e.g. Modern family home" required /></label>
                <label>Listing code<input {...bind("ProductCode")} placeholder={loading ? "Loading…" : "Unavailable"} readOnly /></label>
                <label>Price<input {...bind("Price")} inputMode="decimal" placeholder="Enter price" /></label>
                <label>Category <span aria-hidden="true">*</span>
                  <select {...bind("CategoryId")} required onChange={(event) => {
                    const categoryId = event.target.value;
                    setFields((previous) => ({ ...previous, CategoryId: categoryId, SubCategoryId: "" }));
                  }}>
                    <option value="">Select category</option>
                    {categories.map((item) => <option key={item.id} value={item.id}>{item.categoryTitle}</option>)}
                  </select>
                </label>
                <label>Subcategory
                  <select {...bind("SubCategoryId")} disabled={!availableSubcategories.length} required={availableSubcategories.length > 0}>
                    <option value="">Select subcategory</option>
                    {availableSubcategories.map((item) => <option key={item.id} value={item.id}>{item.subCategoryTitle}</option>)}
                  </select>
                </label>
                <label className={styles.wide}>Property status <span aria-hidden="true">*</span>
                  <select {...bind("PropertyStatus")} required>
                    <option value="">Select status</option>
                    {propertyStatuses.map((status, index) => <option key={status} value={index}>{status}</option>)}
                  </select>
                </label>
              </div>
            </FormSection>

            <FormSection id="property-features" title="Property features" icon={MdOutlineSquareFoot}>
              <div className={styles.fields}>
                <label>Rooms<input {...bind("RoomCount")} inputMode="numeric" placeholder="e.g. 4" /></label>
                <label>Bathrooms<input {...bind("BathRoomCount")} inputMode="numeric" placeholder="e.g. 2" /></label>
                <label>Parking spaces<input {...bind("ParkingCount")} inputMode="numeric" placeholder="e.g. 1" /></label>
                <label>Area<input {...bind("Area")} placeholder="Enter area" /></label>
              </div>
            </FormSection>

            <FormSection id="property-description" title="Description" icon={MdOutlineSubject}>
              <div className={styles.fields}>
                <label className={styles.wide}>Short summary<textarea {...bind("Description")} rows={3} placeholder="Summarize the property and its main selling points." /></label>
                <label className={styles.wide}>Full details<textarea {...bind("Details")} rows={5} placeholder="Describe the layout, amenities, and neighborhood." /></label>
              </div>
            </FormSection>
          </div>

          <div className={styles.stack}>
            <FormSection id="property-photos" title="Property photos" icon={MdOutlineImage}>
              <div className={styles.photoGroup}>
                <h3>Cover photo</h3>
                <p>Shown as the listing thumbnail.</p>
                {cover && <div className={styles.cover}><PhotoPreview file={cover} onRemove={() => setCover(null)} /></div>}
                <label className={styles.upload}>
                  <input id="ThumbnailImg" type="file" accept="image/jpeg,image/png" onChange={(event) => {
                    const [file] = event.target.files;
                    if (file) setCover(file);
                    event.target.value = "";
                  }} />
                  <MdOutlineAddPhotoAlternate aria-hidden="true" />
                  <span>{cover ? "Replace cover photo" : "Choose cover photo"}</span>
                </label>
              </div>

              <div className={styles.photoGroup}>
                <h3>Gallery photos <span aria-hidden="true">*</span></h3>
                <p>Add at least one photo. You can select multiple files.</p>
                <label className={styles.upload}>
                  <input id="ProductFiles" type="file" accept="image/jpeg,image/png" multiple onChange={(event) => {
                    const selection = Array.from(event.target.files, (file) => ({ file, id: nextPhotoId.current++ }));
                    setPhotos((previous) => [...previous, ...selection]);
                    event.target.value = "";
                  }} />
                  <MdOutlineAddPhotoAlternate aria-hidden="true" />
                  <span>Add gallery photos</span>
                </label>
                {photos.length > 0 && <div className={styles.gallery}>
                  {photos.map(({ file, id }) => <PhotoPreview key={id} file={file} onRemove={() => setPhotos((previous) => previous.filter((photo) => photo.id !== id))} />)}
                </div>}
              </div>
            </FormSection>

            <FormSection id="location-and-links" title="Location and links" icon={MdOutlinePlace}>
              <div className={styles.fields}>
                <label className={styles.wide}>Address<input {...bind("Address")} placeholder="Street, neighborhood, city" /></label>
                <label className={styles.wide}>Map link<input {...bind("MapLink")} inputMode="url" placeholder="https://…" /></label>
                <label className={styles.wide}>Video link<input {...bind("VideoLink")} inputMode="url" placeholder="https://…" /></label>
              </div>
            </FormSection>
          </div>
        </div>

        <footer className={styles.actions}>
          <div className={styles.feedback}>
            {error ? <p className={styles.error} role="alert">{error}</p> : <p>Fields marked with * are required.</p>}
          </div>
          <div className={styles.buttons}>
            <Link href="/dashboard/products/productList">Cancel</Link>
            <button type="submit" className="primary-action" disabled={loading || pending || lookupFailed}>
              <MdCheck aria-hidden="true" /> {pending ? "Publishing…" : "Publish property"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
