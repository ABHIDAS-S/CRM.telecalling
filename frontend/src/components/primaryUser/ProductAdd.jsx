import { useEffect, useState, useMemo, useRef } from "react"
import { useForm } from "react-hook-form"
import UseFetch from "../../hooks/useFetch"
import { toast } from "react-toastify"
import {
  ChevronDown,
  Info,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  Tags,
  Trash2
} from "lucide-react"

const CustomSelect = ({ id, value, options, placeholder, onChange }) => {
  const [open, setOpen] = useState(false)
  const selectRef = useRef(null)
  const selectedOption = options.find(
    (option) => String(option.value) === String(value)
  )

  useEffect(() => {
    const closeSelect = (event) => {
      if (!selectRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener("mousedown", closeSelect)
    return () => document.removeEventListener("mousedown", closeSelect)
  }, [])

  return (
    <div ref={selectRef} className="relative mt-0.5">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex h-7 w-full items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-2 text-left text-[11px] font-medium text-slate-700 transition hover:border-blue-300 hover:bg-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
      >
        <span className={selectedOption ? "truncate" : "truncate text-slate-400"}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown
          size={13}
          className={`ml-2 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-30 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl ring-4 ring-slate-100">
          {options.length ? (
            options.map((option) => {
              const active = String(option.value) === String(value)
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center rounded-md px-2 py-1.5 text-left text-[11px] transition ${
                    active
                      ? "bg-blue-600 font-semibold text-white"
                      : "text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {option.label}
                </button>
              )
            })
          ) : (
            <p className="px-2 py-1.5 text-[11px] text-slate-400">No options available</p>
          )}
        </div>
      )}
    </div>
  )
}

const ProductAdd = ({
  process,
  product,
  selected,
  handleProductData,
  handleEditedData,
  index,
  item,
  showHeading = true
}) => {
  console.log(product)
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm()

  const [selectedCompany, setSelectedCompany] = useState(null)
  console.log(selectedCompany)
  const [selectedBranch, setSelectedBranch] = useState(false)
  const [editObject, setEditObject] = useState({
    brands: {},
    categories: {},
    hsn: {}
    // products: [],
  })
  const [selectedcompanyBranch, setselectedCompanyBranch] = useState(null)
  const [showTable, setShowTable] = useState(false)
  const [tableData, setTableData] = useState([])
  console.log(tableData)
  // State to toggle the table
  const [editState, seteditState] = useState(true)
  const [showServices, setShowServices] = useState(false)
  const defaultServicesRef = useRef(null)
  const [servicelist, setservicelist] = useState([])
  console.log(servicelist)
  console.log(servicelist)
  const [data, setData] = useState({
    companies: [],
    brands: [],
    categories: [],
    hsn: []
    // products: [],
  })
  const [tableObject, setTableObject] = useState({
    company_id: "",
    companyName: "",
    branch_id: "",
    branchName: "",
    brand_id: "",
    brandName: "",
    category_id: "",
    categoryName: "",
    hsn_id: "",
    hsnName: ""
  })

  const { data: companyData, error: companyError } = UseFetch(
    "/company/getCompany"
  )
  const { data: hsnData, error: hsnError } = UseFetch(`/inventory/hsnlist`)
  const { data: firstStageTasks, error: firstStageTasksError } = UseFetch(
    "/product/getFirstStageTasks"
  )
  const { data: brandData, error: brandError } = UseFetch(
    `/inventory/getproductsubDetails?tab=brand`
  )
  const { data: services } = UseFetch(
    selectedCompany &&
      selectedcompanyBranch &&
      `/product/getselectedbranchallServices?cmp_id=${selectedCompany}&branch_id=${selectedcompanyBranch}`
  )

  const { data: categoryData, error: categoryError } = UseFetch(
    `/inventory/getproductsubDetails?tab=category`
  )
  useEffect(() => {
    if (services && services.length) {
      // setservicelist(
      // servicelist.map((item)=>(prev)=>({
      // ...prev,
      // id:item._id,
      // servicename:item.servicename}))
      // })
      console.log(services)
      setservicelist(
        services.map((item) => ({
          id: item._id,
          servicename: item.productName
        }))
      )
      console.log("pppp")
    }
  }, [services])
  useEffect(() => {
    const closeServices = (event) => {
      if (!defaultServicesRef.current?.contains(event.target)) {
        setShowServices(false)
      }
    }

    document.addEventListener("mousedown", closeServices)
    return () => document.removeEventListener("mousedown", closeServices)
  }, [])
  useEffect(() => {
    if (selected) {
      setShowTable(true)
      setSelectedBranch(true)

      setTableObject({
        company_id: selected.company_id || "",
        companyName: selected.companyName || "",
        branch_id: selected.branch_id || "",
        branchName: selected.branchName || "",
        brand_id: selected.brand_id || "",
        brandName: selected.brandName || "",
        category_id: selected.category_id || "",
        categoryName: selected.categoryName || "",
        hsn_id: selected.hsn_id || "",
        hsnName: selected.hsnName || ""
      })
      const linkedBranches =
        Array.isArray(item?.selected) && item.selected.length > 0
          ? item.selected
          : [selected]
      const tablearray = linkedBranches.map((sel) => ({
        company_id: sel.company_id || "",
        companyName: sel.companyName || "",
        branch_id: sel.branch_id || "",
        branchName: sel.branchName || "",
        brand_id: sel.brand_id || "",
        brandName: sel.brandName || "",
        category_id: sel.category_id || "",
        categoryName: sel.categoryName || "",
        hsn_id: sel.hsn_id || "",
        hsnName: sel.hsnName || ""
      }))
      setTableData(tablearray)
      // setTableData([
      //   {
      //     company_id: selected.company_id || "",
      //     companyName: selected.companyName || "",
      //     branch_id: selected.branch_id || "",
      //     branchName: selected.branchName || "",
      //     brand_id: selected.brand_id || "",
      //     brandName: selected.brandName || "",
      //     category_id: selected.category_id || "",
      //     categoryName: selected.categoryName || "",
      //     hsn_id: selected.hsn_id || "",
      //     hsnName: selected.hsnName || ""
      //   }
      // ])
      console.log(selected)
console.log("selected")
      Object.keys(selected).forEach((key) => {
        if (key === "brandName") {
          setValue(key, selected?.brand_id?._id)
        } else if (key === "categoryName") {
          setValue(key, selected?.category_id?._id)
        } else if (key === "hsnName") {
          setValue(key, selected?.hsn_id?._id)
        } else if (key === "companyName") {
          setSelectedCompany(selected?.company_id?._id)
          setValue(key, selected?.company_id?._id)
        } else if (key === "branchName") {
console.log(selected?.branch_id)
          setValue(key, selected?.branch_id)
          setselectedCompanyBranch(selected?.branch_id)
        }
        // Log the key if necessary
      })
    }
    if (product) {
      Object.keys(product).forEach((key) => {
        console.log(product)
        // Check if the key is not in the ignored list
        setValue(key, product[key])
      })
      setValue(
        "defaultservices",
        product.defaultservices?.map((item) => item._id) || []
      )
    }
  }, [data])

  useEffect(() => {
    if (companyData) setData((prev) => ({ ...prev, companies: companyData }))
    if (hsnData) setData((prev) => ({ ...prev, hsn: hsnData }))
    if (brandData) setData((prev) => ({ ...prev, brands: brandData }))
    if (categoryData) setData((prev) => ({ ...prev, categories: categoryData }))
  }, [companyData, hsnData, brandData, categoryData])

  useEffect(() => {
    if (
      // productError ||
      companyError ||
      hsnError ||
      firstStageTasksError ||
      brandError ||
      categoryError
    ) {
      const message =
        // productError?.response?.data?.message ||
        companyError?.response?.data?.message ||
        hsnError?.response?.data?.message ||
        firstStageTasksError?.response?.data?.message ||
        brandError?.response?.data?.message ||
        categoryError?.response?.data?.message ||
        "Something went wrong!"
      toast.error(message)
    }
  }, [, companyError, hsnError, firstStageTasksError, brandError, categoryError, tableObject])

  const handleDelete = (id) => {
    const filtereddData = tableData.filter((product, index) => {
      return index !== id
    })

    setTableData(filtereddData)
  }

  const handleEdit = (id) => {
    seteditState(false)
    const itemToEdit = data.products.find((item) => item._id === id)
    if (itemToEdit) {
      setValue("productName", itemToEdit.productName)
      setValue("productPrice", itemToEdit.productPrice)
      setValue("description", itemToEdit.description)
      setValue("company", itemToEdit.company)
      setValue("branch", itemToEdit.branch)
      setValue("brand", itemToEdit.brand)
      setValue("category", itemToEdit.category)
      setValue("hsn", itemToEdit.hsn)
      // Store the ID of the product being edited
    }
  }
  const selectedProductType = watch("productorservicetype")
  console.log(selectedProductType)
  const handleBranchChange = (e) => {
    const branchId = e.target.value
    const selectedBranch = filteredBranches.find(
      (branch) => branch._id === branchId
    )
    console.log(selectedBranch)
    setselectedCompanyBranch(selectedBranch?._id)
    const branchName = selectedBranch.branchName

    setTableObject((prev) => ({
      ...prev,
      branch_id: branchId,
      branchName: branchName
    }))
    setSelectedBranch(true)
    setShowTable(true)
    setValue("branch", branchId)
    setValue("branchName", branchId)
  }

  // const servicelist = [
  //   {
  //     _id: "1",
  //     serviceName: "Tally Software Support Services"
  //   },
  //   {
  //     _id: "2",
  //     serviceName: "Tally Software Services - Auditor"
  //   }
  // ]
  const handleTableData = () => {
    const branchToAdd = { ...tableObject }

    if (!branchToAdd.company_id) {
      toast.error("please select a company")
      return
    }
    if (!branchToAdd.branch_id) {
      toast.error("please select a branch")
      return
    }

    setTableData((currentBranches) => {
      const alreadyAdded = currentBranches.some(
        (branch) =>
          String(branch.company_id) === String(branchToAdd.company_id) &&
          String(branch.branch_id) === String(branchToAdd.branch_id)
      )
      if (alreadyAdded) {
        toast.error("Company and branch already added")
        return currentBranches
      }

      return [...currentBranches, branchToAdd]
    })
  }

  const handleCompanyChange = (e) => {
    const companyId = e.target.value

    const selectedCompany = data.companies.find(
      (branch) => branch._id === companyId
    )
    setTableObject((prev) => ({
      ...prev,
      company_id: companyId,
      companyName: selectedCompany.companyName
    }))

    setSelectedCompany(companyId)
    setValue("companyName", companyId)

    // setValue("companyName", selectedCompany.companyName) // Update the value in react-hook-form
  }

  const handleBrandChange = (e) => {
    const brandId = e.target.value
    const selectedBrand = data.brands.find((brand) => brand._id === brandId)

    setTableObject((prev) => ({
      ...prev,
      brand_id: brandId,
      brandName: selectedBrand.brand
    }))
    setValue("brandName", brandId)

    setTableData((prev) =>
      prev.map((item) => ({
        ...item,
        brand_id: brandId,
        brandName: selectedBrand.brand
      }))
    )

    // setValue("brandName", brandId) // Update the value in react-hook-form
  }

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value
    const selectedCategory = data.categories.find(
      (category) => category._id === categoryId
    )
    setTableObject((prev) => ({
      ...prev,
      category_id: categoryId,
      categoryName: selectedCategory.category
    }))
    setTableData((prev) =>
      prev.map((item) => ({
        ...item,
        category_id: categoryId,
        categoryName: selectedCategory.category
      }))
    )

    setValue("category", categoryId)
    setValue("categoryName", categoryId)
  }
  const handleHsnChange = (e) => {
    const hsnId = e.target.value
    const selectedHsn = data.hsn.find((hsn) => hsn._id === hsnId)
    setTableObject((prev) => ({
      ...prev,
      hsn_id: hsnId,
      hsnName: selectedHsn?.hsnSac || ""
    }))
    setTableData((prev) =>
      prev.map((item) => ({
        ...item,
        hsn_id: hsnId,
        hsnName: selectedHsn?.hsnSac || ""
      }))
    )

    setValue("hsn", hsnId)
    setValue("hsnName", hsnId)
  }
  const companyOptions = useMemo(
    () =>
      data.companies.map((company) => ({
        value: company._id,
        label: company.companyName
      })),
    [data.companies]
  )

  const filteredBranches = useMemo(
    () =>
      data.companies.find((company) => company._id === selectedCompany)
        ?.branches || [],
    [data.companies, selectedCompany]
  )

  const branchOptions = useMemo(
    () =>
      filteredBranches.map((branch) => ({
        value: branch._id,
        label: branch.branchName
      })),
    [filteredBranches]
  )
  //options for brands
  const brandOptions = useMemo(
    () =>
      data.brands.map((brand) => ({
        value: brand._id,
        label: brand.brand
      })) || [],
    [data.brands]
  )
  const categoryOptions = useMemo(
    () =>
      data.categories.map((category) => ({
        value: category._id,
        label: category.category
      })) || [],
    [data.categories]
  )
  const hsnOptions = useMemo(
    () =>
      data.hsn.map((hsndata) => ({
        _id: hsndata._id,
        label: hsndata.hsnSac
      })) || [],
    [data.hsn]
  )

  const toggleTable = () => {
    setShowTable(!showTable)
  }

  const onSubmit = async (data, event) => {
    event.preventDefault()
    console.log("hhhh")
    console.log(process)
    console.log(data)
    console.log(tableData)
    if (tableData.length === 0) {
      toast.error("Add at least one branch before saving the product")
      return
    }
    try {
      if (process === "Registration") {
        await handleProductData(data, tableData)
      } else if (process === "edit") {
        console.log("hhhh")
        await handleEditedData(data, tableData)
      }
      // Refetch the product data
    } catch (error) {
      console.log("error on onsubmit", error)
      toast.error("Failed to add product!")
    }
  }
  console.log(errors)
  const fieldClass =
    "mt-0.5 h-7 w-full rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
  const labelClass = "block text-[10px] font-semibold text-slate-600"
  const sectionHeading = (Icon, title, tone) => (
    <div className={`flex items-center gap-2 rounded-t-lg px-2.5 py-1.5 ${tone}`}>
      <span className="grid h-5 w-5 place-items-center rounded-md bg-white/90 shadow-sm">
        <Icon size={13} />
      </span>
      <h3 className="text-xs font-bold text-slate-800">{title}</h3>
    </div>
  )

  const handleReset = () => {
    reset()
    setTableData([])
    setSelectedCompany(null)
    setselectedCompanyBranch(null)
    setSelectedBranch(false)
    setShowServices(false)
    setTableObject({
      company_id: "",
      companyName: "",
      branch_id: "",
      branchName: "",
      brand_id: "",
      brandName: "",
      category_id: "",
      categoryName: "",
      hsn_id: "",
      hsnName: ""
    })
  }

  return (
    <div className="product-master-form min-h-0 lg:h-[calc(100dvh-9rem)] lg:max-h-[calc(100dvh-9rem)]">
      <form onSubmit={handleSubmit(onSubmit)} className="flex h-full min-h-0 flex-col overflow-visible rounded-xl border border-slate-200 bg-white shadow-sm">
        {showHeading && <h2 className="border-b border-slate-100 px-3 py-2 text-sm font-bold text-slate-900">Product Master</h2>}
        <div className="min-h-0 flex-1 overflow-visible p-1.5">
          <div className="grid gap-2 xl:grid-cols-2">
            <section className="overflow-visible rounded-lg border border-blue-100 bg-white">
              {sectionHeading(Info, "Basic Information", "bg-blue-50 text-blue-600")}
              <div className="grid grid-cols-1 gap-1.5 p-2 sm:grid-cols-2">
                <div><label htmlFor="productName" className={labelClass}>Product Name <span className="text-red-500">*</span></label><input id="productName" type="text" {...register("productName", { required: "Product name is required" })} className={fieldClass} placeholder="Enter product name..." />{errors.productName && <p className="mt-1 text-[10px] text-red-600">{errors.productName.message}</p>}</div>
                <div><label htmlFor="shortName" className={labelClass}>Short Name</label><input id="shortName" type="text" {...register("shortName")} className={fieldClass} placeholder="Enter short name..." /></div>
                <div><label htmlFor="productPrice" className={labelClass}>Product Price</label><input id="productPrice" type="number" {...register("productPrice")} className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} placeholder="Enter price..." /></div>
                <div><label htmlFor="firstStage" className={labelClass}>First Stage</label><CustomSelect id="firstStage" value={watch("firstStage")} placeholder="Select first stage" options={(firstStageTasks || []).map((task) => ({ value: task._id, label: `${task.taskName}${task.code ? ` (${task.code})` : ""}` }))} onChange={(value) => setValue("firstStage", value)} /></div>
              </div>
            </section>

            <section className="rounded-lg border border-emerald-100 bg-white">
              {sectionHeading(Tags, "Classification", "bg-emerald-50 text-emerald-600")}
              <div className="grid grid-cols-1 gap-1.5 p-2 sm:grid-cols-2 lg:grid-cols-3">
                <div><label htmlFor="brandName" className={labelClass}>Brand</label><CustomSelect id="brandName" value={watch("brandName")} placeholder="Select brand" options={data.brands.map((brand) => ({ value: brand._id, label: brand.brand }))} onChange={(value) => handleBrandChange({ target: { value } })} /></div>
                <div><label htmlFor="categoryName" className={labelClass}>Category</label><CustomSelect id="categoryName" value={watch("categoryName")} placeholder="Select category" options={data.categories.map((category) => ({ value: category._id, label: category.category }))} onChange={(value) => handleCategoryChange({ target: { value } })} /></div>
                <div><label htmlFor="hsnName" className={labelClass}>HSN / Tax</label><CustomSelect id="hsnName" value={watch("hsnName")} placeholder="Select HSN" options={hsnOptions.map((hsn) => ({ value: hsn._id, label: hsn.label }))} onChange={(value) => handleHsnChange({ target: { value } })} /></div>
                <div className="sm:col-span-2 lg:col-span-3"><label htmlFor="description" className={labelClass}>Description</label><textarea id="description" {...register("description")} className={`${fieldClass} h-9 resize-none py-1.5`} placeholder="Enter product description..." /></div>
              </div>
            </section>

            <section className="rounded-lg border border-amber-100 bg-white">
              {sectionHeading(Settings2, "Availability & Settings", "bg-amber-50 text-amber-600")}
              <div className="grid grid-cols-1 gap-1.5 p-2 sm:grid-cols-2">
                <div><label htmlFor="companyName" className={labelClass}>Company</label><CustomSelect id="companyName" value={watch("companyName")} placeholder="Select company" options={data.companies.map((company) => ({ value: company._id, label: company.companyName }))} onChange={(value) => handleCompanyChange({ target: { value } })} /></div>
                <div><label htmlFor="branchName" className={labelClass}>Branch</label><CustomSelect id="branchName" value={watch("branchName")} placeholder="Select branch" options={filteredBranches.map((branch) => ({ value: branch._id, label: branch.branchName }))} onChange={(value) => handleBranchChange({ target: { value } })} /></div>
                <div><label htmlFor="productorservicetype" className={labelClass}>Product Type <span className="text-red-500">*</span></label><CustomSelect id="productorservicetype" value={selectedProductType} placeholder="Select product type" options={[{ value: "Primaryproduct", label: "Product" }, { value: "Additionalservice", label: "Additional Service" }, { value: "Enhancedservice", label: "Enhanced Service" }]} onChange={(value) => setValue("productorservicetype", value, { shouldValidate: true })} />{errors.productorservicetype && <p className="mt-1 text-[10px] text-red-600">{errors.productorservicetype.message}</p>}</div>
                <div><label htmlFor="status" className={labelClass}>Status <span className="text-red-500">*</span></label><CustomSelect id="status" value={watch("status")} placeholder="Select status" options={[{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }]} onChange={(value) => setValue("status", value, { shouldValidate: true })} />{errors.status && <p className="mt-1 text-[10px] text-red-600">{errors.status.message}</p>}</div>
                {selectedProductType === "Primaryproduct" && <div ref={defaultServicesRef} className="relative"><label className={labelClass}>Default Services</label><button type="button" onClick={() => setShowServices((value) => !value)} className={`${fieldClass} flex items-center justify-between border-blue-100 bg-gradient-to-r from-blue-50 to-violet-50 text-left font-medium hover:border-blue-300`}>Choose default services <ChevronDown size={14} className={`text-blue-500 transition-transform ${showServices ? "rotate-180" : ""}`} /></button>{showServices && <div className="absolute bottom-full z-20 mb-1 max-h-32 w-full overflow-y-auto rounded-lg border border-blue-100 bg-white p-2 shadow-xl ring-4 ring-blue-50">{servicelist.length ? servicelist.map((service) => <label key={service.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-slate-700 hover:bg-blue-50"><input type="checkbox" value={service.id} {...register("defaultservices")} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />{service.servicename}</label>) : <p className="px-2 py-1 text-xs text-slate-400">Select a company and branch to view services.</p>}</div>}</div>}
              </div>
            </section>

            <section className="rounded-lg border border-violet-100 bg-white">
              <div className="flex items-center justify-between rounded-t-lg bg-violet-50 px-2.5 py-1.5"><div className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-md bg-white/90 text-violet-600 shadow-sm"><Link2 size={13} /></span><h3 className="text-xs font-bold text-slate-800">Linked Branches</h3><span className="rounded-full bg-violet-100 px-1.5 py-0.5 text-[9px] font-semibold text-violet-700">{tableData.length} linked</span></div><button type="button" onClick={handleTableData} className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-white px-2 py-1 text-[10px] font-semibold text-violet-700 hover:bg-violet-100"><Plus size={12} />Add Branch</button></div>
              <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-left text-xs"><thead className="bg-slate-50 text-[9px] uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-1 font-semibold">Company Name</th><th className="px-3 py-1 font-semibold">Branch Name</th><th className="w-16 px-3 py-1 text-center font-semibold">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{tableData.length === 0 ? <tr><td colSpan="3" className="px-3 py-2 text-center text-[11px] text-slate-400">Select a company and branch, then choose Add Branch.</td></tr> : tableData.map((linkedBranch, rowIndex) => <tr key={`${linkedBranch.company_id}-${linkedBranch.branch_id}-${rowIndex}`}><td className="px-3 py-1 font-medium text-slate-700"><span className="mr-1.5 inline-grid h-4 w-4 place-items-center rounded bg-emerald-100 text-[9px] text-emerald-700">{linkedBranch.companyName?.charAt(0)}</span>{linkedBranch.companyName}</td><td className="px-3 py-1 text-slate-600">{linkedBranch.branchName}</td><td className="px-3 py-1 text-center"><button type="button" onClick={() => handleDelete(rowIndex)} className="rounded p-1 text-rose-500 hover:bg-rose-50" aria-label={`Remove ${linkedBranch.branchName}`}><Trash2 size={13} /></button></td></tr>)}</tbody></table></div>
            </section>
          </div>
        </div>
        <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2"><button type="button" onClick={handleReset} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"><RotateCcw size={13} />Reset</button><button type="submit" className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"><Save size={13} />Save Product</button></div>
      </form>
    </div>
  )
}

export default ProductAdd
