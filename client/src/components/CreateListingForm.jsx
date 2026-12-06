import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";

const CAMPUS_MEETUP_ZONES = [
  "Agora",
  "Library",
  "Student Union (LUSU)",
  "CJ Sanders Fieldhouse",
  "University Centre",
];

const BOOK_CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"];

const CreateListingForm = ({ sellerId, onSuccess }) => {
  const [formData, setFormData] = useState({
    category_id: "",
    department_id: "",
    title: "",
    isbn: "",
    course_code: "",
    edition: "",
    price: "",
    condition: "",
    meetup_zone: "",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [taxonomyLoading, setTaxonomyLoading] = useState(true);
  const [taxonomyError, setTaxonomyError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTaxonomy() {
      try {
        const results = await Promise.all(
          ["categories", "departments"].map(async (type) => {
            const response = await fetch(`/api/taxonomy/${type}`, {
              signal: controller.signal,
            });

            if (!response.ok) {
              throw new Error("Unable to load categories and departments.");
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
              throw new Error("Invalid taxonomy response.");
            }

            return data.filter((item) => item.is_active !== false);
          }),
        );

        if (!controller.signal.aborted) {
          setCategories(results[0]);
          setDepartments(results[1]);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setTaxonomyError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setTaxonomyLoading(false);
        }
      }
    }

    void loadTaxonomy();

    return () => controller.abort();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const { title, course_code, price, condition, meetup_zone, description } =
      formData;

    if (!title || !course_code || !condition || !meetup_zone || !description) {
      setErrorMessage("Please fill in all mandatory fields.");
      return;
    }

    if (price === "" || isNaN(price) || Number(price) < 0) {
      setErrorMessage("Price must be a valid non-negative number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(price),
          seller_id: sellerId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create listing.");
      }

      if (photo && data.id) {
        const photoFormData = new FormData();
        photoFormData.append("photo", photo);

        const photoResponse = await fetch(`/api/listings/${data.id}/photos`, {
          method: "POST",
          body: photoFormData,
        });

        if (!photoResponse.ok) {
          const photoData = await photoResponse.json();
          console.error("Photo upload warning:", photoData.error);
        }
      }

      if (onSuccess) {
        onSuccess(data);
      }
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    "w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink";
  const labelClasses =
    "block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="pb-4 mb-2 border-b border-lu-border">
        <h2 className="text-2xl font-bold text-lu-cobalt">
          Create Textbook Listing
        </h2>
        <span className="lu-gold-rule mt-2" />
        <p className="text-xs text-lu-muted mt-2">
          Fields marked with an asterisk (*) are required.
        </p>
      </div>

      {errorMessage && (
        <div className="bg-red-50 border-l-4 border-lu-crimson p-3 text-lu-crimson text-sm">
          {errorMessage}
        </div>
      )}

      {taxonomyLoading && (
        <p className="text-xs text-lu-muted">
          Loading categories and departments...
        </p>
      )}

      {taxonomyError && (
        <p role="alert" className="text-sm text-lu-crimson">
          {taxonomyError} Close and reopen this form to retry.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category_id" className={labelClasses}>
            Category
          </label>
          <select
            id="category_id"
            name="category_id"
            className={inputClasses}
            value={formData.category_id}
            onChange={handleChange}
            disabled={taxonomyLoading || Boolean(taxonomyError)}
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="department_id" className={labelClasses}>
            Department
          </label>
          <select
            id="department_id"
            name="department_id"
            className={inputClasses}
            value={formData.department_id}
            onChange={handleChange}
            disabled={taxonomyLoading || Boolean(taxonomyError)}
          >
            <option value="">Select Department</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name} ({department.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="title" className={labelClasses}>
          Book Title *
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className={inputClasses}
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. Software Engineering"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="isbn" className={labelClasses}>
            ISBN
          </label>
          <input
            id="isbn"
            name="isbn"
            type="text"
            className={inputClasses}
            value={formData.isbn}
            onChange={handleChange}
            placeholder="e.g. 9780134670942"
          />
        </div>

        <div>
          <label htmlFor="course_code" className={labelClasses}>
            Course Code *
          </label>
          <input
            id="course_code"
            name="course_code"
            type="text"
            className={inputClasses}
            placeholder="e.g. COMP-1411"
            value={formData.course_code}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="edition" className={labelClasses}>
            Edition
          </label>
          <input
            id="edition"
            name="edition"
            type="text"
            className={inputClasses}
            value={formData.edition}
            onChange={handleChange}
            placeholder="e.g. 10th Edition"
          />
        </div>

        <div>
          <label htmlFor="price" className={labelClasses}>
            Price ($) *
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            className={inputClasses}
            value={formData.price}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="condition" className={labelClasses}>
            Condition *
          </label>
          <select
            id="condition"
            name="condition"
            className={inputClasses}
            value={formData.condition}
            onChange={handleChange}
          >
            <option value="">Select Condition</option>
            {BOOK_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="meetup_zone" className={labelClasses}>
            Campus Meetup Zone *
          </label>
          <select
            id="meetup_zone"
            name="meetup_zone"
            className={inputClasses}
            value={formData.meetup_zone}
            onChange={handleChange}
          >
            <option value="">Select Meetup Location</option>
            {CAMPUS_MEETUP_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClasses}>
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          rows="3"
          className={inputClasses}
          value={formData.description}
          onChange={handleChange}
          placeholder="Include details about highlights, notes, or physical condition..."
        />
      </div>

      <div>
        <label htmlFor="photo" className={labelClasses}>
          Upload Photo
        </label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          className="block w-full text-sm text-lu-muted file:mr-4 file:py-2 file:px-4 file:rounded-[2px] file:border file:border-lu-cobalt/30 file:text-xs file:font-bold file:uppercase file:tracking-wider file:bg-lu-ice-soft file:text-lu-cobalt hover:file:bg-lu-ice cursor-pointer"
          onChange={handleFileChange}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-4 py-2.5 px-4 bg-lu-cobalt hover:bg-lu-navy text-white text-xs font-bold uppercase tracking-wider border border-lu-navy rounded-[2px] focus:outline-none focus:ring-2 focus:ring-lu-cobalt disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? "Creating..." : "Create Listing"}
      </button>
    </form>
  );
};

CreateListingForm.propTypes = {
  sellerId: PropTypes.string.isRequired,
  onSuccess: PropTypes.func,
};

export default CreateListingForm;
