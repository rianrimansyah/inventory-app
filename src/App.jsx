import { useState, useEffect } from "react";
import { validateProduct, isDuplicate } from "./utils/validation";

const Input = ({
  children,
  name,
  type,
  value,
  placeholder,
  onChange,
  error,
}) => {
  return (
    <div className="flex flex-col">
      <label 
      htmlFor={name}
      className="text-sm font-semibold">{children}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`border-2 rounded-lg shadow-sm pl-2 w-full px-3 py-2 ${error ? "border-red-700" : "border-blue-500"}`}
      />
      {error && <p id={`${name}-error`} className="text-red-500 text-sm">{error}</p>}
    </div>
  );
};

const Inputs = ({ form, onChange, errors }) => {
  return (
    <div className="flex flex-col gap-2">
      <Input
        name="name"
        type="text"
        value={form.name}
        placeholder="Masukan nama produk"
        onChange={onChange}
        error={errors.name}
      >
        Nama
      </Input>
      <div className="pt-3">
        <label htmlFor="category" className="text-sm font-semibold">Kategori</label>
        <select
          name="category"
          id="category"
          value={form.category}
          onChange={onChange}
          className={`border-2 px-5 py-2 w-full rounded-lg shadow-sm ${errors.category ? "border-red-700" : "border-gray-500"}`}
        >
          <option value="">Pilih kategori</option>
          <option value="Makanan">Makanan</option>
          <option value="Minuman">Minuman</option>
          <option value="Obat">Obat</option>
          <option value="Rokok">Rokok</option>
          <option value="Chemical">Chemical</option>
        </select>
        {errors.category && (
          <p className="text-red-500 text-sm">{errors.category}</p>
        )}
      </div>

      <Input
        name="supplier"
        type="text"
        value={form.supplier}
        placeholder="Masukan nama supplier"
        onChange={onChange}
        error={errors.supplier}
      >
        Supplier
      </Input>
      <Input
        name="price"
        type="number"
        value={form.price}
        placeholder="Masukan harga produk"
        onChange={onChange}
        error={errors.price}
      >
        Harga
      </Input>
      <Input
        name="stock"
        type="number"
        value={form.stock}
        placeholder="Masukan Stok produk"
        onChange={onChange}
        error={errors.stock}
      >
        Stok
      </Input>
    </div>
  );
};

export default function App() {
  const [form, setForm] = useState({
    name: "",
    category: "",
    supplier: "",
    price: "",
    stock: "",
  });
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [apiProducts, setApiProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  
  const API_URL = "https://dummyjson.com/products?limit=8";
  
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setApiError(null);
        const res = await fetch(API_URL);
        if (!res.ok) {
          throw new Error("Gagal mengambil data")
        }
        const data = await res.json();
        setApiProducts(data.products);
        
      } catch (err) {
        setApiError(err.message)
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) {
      update()
    } else {
      add()
    }
  };

  const validate = () => {
    const newErrors = validateProduct(form);

    if (!newErrors.name && isDuplicate(products, form.name, editId)) {
      newErrors.name = "Nama produk sudah ada";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearInput = () => {
    setForm({
      name: "",
      category: "",
      supplier: "",
      price: "",
      stock: "",
    });
  };

  const cancel = () => {
    clearInput();
    setEditId(null);
    setErrors({});
  };

  const add = () => {
    const isValid = validate();
    if (!isValid) return;

    setProducts((prev) => [
      ...prev,
      {
        ...form,
        id: Date.now(),
        price: Number(form.price),
        stock: Number(form.stock),
      },
    ]);

    clearInput();
  };

  const remove = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const edit = (id) => {
    const editProduct = products.find((item) => item.id === id);
    setForm({
      name: editProduct.name,
      category: editProduct.category,
      supplier: editProduct.supplier,
      price: String(editProduct.price),
      stock: String(editProduct.stock),
    });
    setEditId(id);
    setErrors({});
  };

  const update = () => {
    const isValid = validate();
    if (!isValid) return;

    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === editId) {
          return {
            ...form,
            id: editId,
            price: Number(form.price),
            stock: Number(form.stock),
          };
        }
        return item;
      }),
    );
    clearInput();
    setEditId(null);
  };

  const searchProducts = products.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="mx-auto w-full max-w-5xl">
        <div className="">
          <h1 className="bg-blue-500 my-5 rounded-t-xl text-2xl text-white font-bold text-center py-5 ">
            {editId ? "Edit Produk" : "Masukan Produk"}
          </h1>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <form 
            onSubmit={handleSubmit}
            className="pb-5">
              <Inputs 
              form={form} 
              onChange={handleChange}
              errors={errors} />
              <button
                type="submit"
                className={`rounded px-2 mt-5 shadow-xl text-white ${editId ? "bg-green-500" : "bg-blue-500"}`}
              >
                {editId ? "Simpan" : "Tambah"}
              </button>
              {editId && <button
              type="button"
              className="bg-gray-500 px-5 ml-5 text-white rounded"
              onClick={cancel}>Batal</button>}
            </form>
            <div className="flex flex-col justify-center gap-5 mb-5">
              <p className="bg-blue-500 py-1 pl-3 text-white rounded-xl">
                Total produk: {products.length}
              </p>
              <input
                type="text"
                value={search}
                placeholder="Cari Produk..."
                onChange={(e) => setSearch(e.target.value)}
                className="border-2 border-blue-300 rounded-xl p-1 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
              />
            </div>
          </div>
        </div>
        <div className="mt-6 overflow-x-auto bg-white shadow">
        <table className="w-full min-w-180 border-collapse text-sm">
          <thead>
            <tr>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Nama
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Kategori
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Supplier
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Harga
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Stock
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Total
              </th>
              <th className="border-2 border-black bg-blue-500 text-white px-3">
                Edit
              </th>
            </tr>
          </thead>
          <tbody>
            {searchProducts.map((item) => (
              <tr key={item.id}>
                <td className="border-2 border-black px-2 py-1">{item.name}</td>
                <td className="border-2 border-black px-2 py-1">
                  {item.category}
                </td>
                <td className="border-2 border-black px-2 py-1">
                  {item.supplier}
                </td>
                <td className="border-2 border-black px-2 py-1">
                  {item.price.toLocaleString("id-ID")}
                </td>
                <td className="border-2 border-black px-2 py-1">
                  {item.stock}
                </td>
                <td className="border-2 border-black px-2 py-1">
                  Rp {(item.price * item.stock).toLocaleString("id-ID")}
                </td>
                <td className="border-2 border-black px-2 py-1">
                  <div className="flex justify-center gap-2">
                    <button
                      className="bg-green-700 text-white rounded px-4"
                      onClick={() => edit(item.id)}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-red-700 text-white rounded px-2"
                      onClick={() => remove(item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {searchProducts.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="border border-black px-2 py-1 text-center"
                >
                  Produk tidak ditemukan
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        <div className="mt-10">
        <h2 className="text-xl text-center mb-10 bg-blue-700 py-2 font-bold text-white">Product dari Api</h2>
        {loading && <p>Sedang memuat Data</p>}
        {apiError && <p>Error : {apiError}</p>}
        
        {!loading && !apiError && (
          <article className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-7 md:rounded-2xl">
            {apiProducts.map((item) => (
            <div 
            className="bg-blue-200 shadow-lg rounded-lg py-5 flex flex-col"
            key={item.id}>
              <h1 className="text-center px-2">{item.title}</h1>
              <img 
              className="w-30 h-30 object-contain mx-auto"
              src={item.thumbnail}/>
              <p className="pl-2 mb-3">{item.price}</p>
              <div className="flex gap-2 px-2 mt-auto">
                <button className="bg-blue-700 text-white font-semibold px-8 rounded hover:cursor-pointer hover:bg-white hover:text-blue-700">Beli</button>
                <button className="px-2 rounded bg-white hover:cursor-pointer hover:bg-amber-500">🛒</button>
              </div>
              </div>
            ))}
          </article>
        )}
      </div>
      </div>
      
    </div>
    );
  };