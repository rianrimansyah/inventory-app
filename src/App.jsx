import {useState, useEffect} from 'react';

const Input = ({name, type, value, placeholder, onChange, error}) => {
  return (
    <div>
      <input
      name= {name}
      type= {type}
      value= {value}
      placeholder= {placeholder}
      onChange= {onChange}
      className={`border ${error ? "border-red-700" : "border-gray-500"}`}
      />
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
    )
}

const Inputs = ({form, onChange, errors}) => {
  return (
    <div>
        <Input 
      name= "name"
      type = "text"
      value = {form.name}
      placeholder = "Masukan nama produk"
      onChange={onChange}
      error={errors.name}
      />
      <div>
        <select
      name= "category"
      value = {form.category}
      onChange={onChange}
      className={`border ${errors.category ? "border-red-700" : "border-gray-500"}`}
      >
        <option value="">Pilih kategori</option>
        <option value="Makanan">Makanan</option>
        <option value="Minuman">Minuman</option>
        <option value="Obat">Obat</option>
        <option value="Rokok">Rokok</option>
        <option value="Chemical">Chemical</option>
      </select>
      {errors.category && <p className="text-red-500 text-sm">{errors.category}</p>}
      </div>
      
      <Input 
      name= "supplier"
      type = "text"
      value = {form.supplier}
      placeholder = "Masukan nama supplier"
      onChange={onChange}
      error={errors.supplier}
      />
      <Input 
      name= "price"
      type = "number"
      value = {form.price}
      placeholder = "Masukan harga produk"
      onChange={onChange}
      error={errors.price}
      />
      <Input 
      name= "stock"
      type = "number"
      value = {form.stock}
      placeholder = "Masukan Stok produk"
      onChange={onChange}
      error={errors.stock}
      />
    </div>
    )
}

export default function App() {
  const [form, setForm] = useState({
    name: "",
    category: "",
    supplier: "",
    price: "",
    stock: "",
  })
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    if (saved) {
      return JSON.parse(saved);
    }
  })
  
  useEffect (() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);
  
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  
  const handleChange = (e) => {
    const {name, value} = e.target;
    setForm((prev) => ({...prev, [name]: value}))
    setErrors((prev) => ({...prev, [name] : ""}))
  };
  
  const validate = () => {
  const newErrors = {};
  if (form.name.trim() === "") {
    newErrors.name = "Nama tidak boleh kosong"
  }
  
  if (form.category.trim() === "") {
    newErrors.category = "Pilih kategori"
  }
  
  if (form.supplier.trim() === "") {
    newErrors.supplier = "Isi nama supplier terlebih dulu"
  }
  
  if (form.price.trim() === "") {
    newErrors.price = "Harga tidak boleh kosong"
  } else if (Number.isNaN(Number(form.price))) {
    newErrors.price = "Harga harus berupa angka"
  } else if (Number(form.price) <= 0) {
    newErrors.price = "Harga harus lebih dari 0"
  }
  
  if (form.stock.trim() === "") {
    newErrors.stock = "Stok tidak boleh kosong"
  } else if (Number.isNaN(Number(form.stock))) {
    newErrors.stock = "Stok harus berupa angka"
  } else if (Number(form.stock) <= 0) {
    newErrors.stock = "Stok harus lebih dari 0"
  }
  setErrors(newErrors)
  return Object.keys(newErrors).length === 0
}
  
  const clearInput = () => {
    setForm({
      name: "",
      category: "",
      supplier: "",
      price: "",
      stock: "",
    })
  }
  
  const cancel = () => {
    clearInput();
    setEditId(null);
    setErrors({});
  }
  
  const add = () => {
    const isValid = validate();
    if (!isValid) return;
    
    setProducts((prev) => [...prev,
    {...form,
    id: Date.now(),
    price: Number(form.price), 
    stock: Number(form.stock)  
    }])
    
    clearInput()
  }
  
  const remove = (id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id))
  }
  
  const edit = (id) => {
    const editProduct = products.find((item) => item.id === id)
    setForm({
      name: editProduct.name,
      category: editProduct.category,
      supplier: editProduct.supplier,
      price: String(editProduct.price),
      stock : String(editProduct.stock)
    });
    setEditId(id)
    setErrors({})
  }
  
  const update = () => {
    const isValid = validate();
    if (!isValid) return;
    
    setProducts((prev) => prev.map((item) => {
      if (item.id === editId) {
        return {...form,
          id: editId,
          price: Number(form.price),
          stock: Number(form.stock)}
      }
      return item
    }))
    clearInput();
    setEditId(null)
  }
  
  const searchProducts = products.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))
  
  return (
    <div className="flex flex-col min-h-screen items-center">
      <div>
        <h1>Input produk</h1>
        <div>
          <Inputs form={form} onChange={handleChange} errors={errors}/>
          <div>
            <button onClick={editId ? update : add}>{editId ? "Simpan" : "Tambah"}</button>
            {editId && <button onClick={cancel}>Batal</button>}
          </div>
          <input
          type="text"
          value={search}
          placeholder="Cari Produk..."
          onChange={(e) => setSearch(e.target.value)}
          />
          <p>Total produk: {products.length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Nama</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Kategori</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Supplier</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Harga</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Stock</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-3">Total harga</th>
              <th className="border border-2 border-black bg-blue-500 text-white px-15">Edit</th>
            </tr>
          </thead>
          <tbody>
            {searchProducts.map((item) => (
            <tr key={item.id}>
              <td className="border border-2 border-black px-2 py-1">{item.name}</td>
              <td className="border border-2 border-black px-2 py-1">{item.category}</td>
              <td className="border border-2 border-black px-2 py-1">{item.supplier}</td>
              <td className="border border-2 border-black px-2 py-1">{item.price.toLocaleString("id-ID")}</td>
              <td className="border border-2 border-black px-2 py-1">{item.stock}</td>
              <td className="border border-2 border-black px-2 py-1">Rp {(item.price * item.stock).toLocaleString("id-ID")}</td>
              <td className="border border-2 border-black px-2 py-1">
                <div className="flex justify-center gap-2">
                  <button className="bg-green-700 text-white rounded px-4"
                  onClick={() => edit(item.id)}
                  >Edit</button>
                <button className="bg-red-700 text-white rounded px-2"
                onClick={() => remove(item.id)}
                >Hapus</button>
                </div>
                
              </td>
            </tr>
            ))}
            {searchProducts.length === 0 && (
  <tr>
    <td colSpan={7} className="border border-black px-2 py-1 text-center">
      Produk tidak ditemukan
    </td>
  </tr>
)}
          </tbody>
        </table>
      </div>
    </div>
    )
}