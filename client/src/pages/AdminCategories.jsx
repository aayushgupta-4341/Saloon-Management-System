import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");

  async function loadCategories() {
    try {
      setCategories((await api.get("/categories")).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    try {
      await api.post("/admin/categories", { name, parentId });
      toast.success("Category added");
      setName("");
      loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div>
      <h1>Categories</h1>
      <div className="grid grid-2">
        {categories.map((category) => (
          <div key={category._id} className="card">
            <h3>{category.name}</h3>
            <p className="grey small">{category.subs.length > 0 ? category.subs.map((s) => s.name).join(", ") : "No sub categories yet"}</p>
          </div>
        ))}
      </div>

      <h2>Add a category</h2>
      <form className="form" onSubmit={handleAdd}>
        <label>Category name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>
          Under main category (leave empty to create a main category)
          <select value={parentId} onChange={(e) => setParentId(e.target.value)}>
            <option value="">None (new main category)</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
        </label>
        <button className="btn" type="submit">Add category</button>
      </form>
    </div>
  );
}

export default AdminCategories;
