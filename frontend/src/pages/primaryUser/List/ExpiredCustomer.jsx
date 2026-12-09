
import { useEffect, useState, useRef } from "react"
import { createPortal } from "react-dom"
import { PropagateLoader } from "react-spinners"
import { CiEdit } from "react-icons/ci"
import MyDatePicker from "../../../components/common/MyDatePicker"
import BarLoader from "react-spinners/BarLoader"
import api from "../../../api/api"
import ExpiryRegisterTable from "../../../components/primaryUser/ExpiryRegisterTable"
import BranchDropdown from "../../../components/primaryUser/BranchDropdown"
import { useNavigate } from "react-router-dom"
import { formatDate } from "../../../utils/dateUtils"
import NoDataAvailable from "../../../components/NodataAvailable"
import Tiles from "../../../components/common/Tiles"
import { parseISO, differenceInDays } from "date-fns"
import { PerformanceModal } from "../../../components/primaryUser/PerformanceModal"
import { StaticSidebar } from "../../../components/primaryUser/StaticSidebar"
import AdminHeader from "../../../header/AdminHeader"
import StaffHeader from "../../../header/StaffHeader"
import UseFetch from "../../../hooks/useFetch"
import {
  Eye,
  Phone,
  Mail,
  Settings,
  MessageSquareText,
  User,
  Calendar,
  Clock,
  UserPlus,
  UserCheck,
  IndianRupee,
  BellRing,
  History,
  ChevronDown,
  ChevronRight,
  X,
  MapPin,
  Hash,
  Building2,
  Globe2,
  Landmark
} from "lucide-react"

const ExpiredCustomer = () => {
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [dates, setDates] = useState({ startDate: "", endDate: "" })
  const [noofCalls, setnoofCalls] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 })
  const [hasMounted, setHasMounted] = useState(false)
  const [showFullAddress, setShowFullAddress] = useState({})
  const [user, setUser] = useState(null)
  const [Calls, setCalls] = useState([])
  const [callList, setCallList] = useState([])
  const [expiryFilterType, setExpiryFilterType] = useState("amc")
  const [cachedcallsummary, setcachedcallsummary] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isCustomerDetailsExpanded, setIsCustomerDetailsExpanded] = useState(false)
  const [activeNameTooltip, setActiveNameTooltip] = useState(null)
  const [individualData, setIndividualData] = useState([])
  const [branch, setBranch] = useState([])
  const [expiredCustomerId, setExpiredCustomerId] = useState([])
  const [expiredCustomerList, setexpiryRegisterList] = useState([])
  const [cachedcustomerSummary, setcachedcustomerSummary] = useState([])
  const [userBranch, setUserBranch] = useState([])
  const [userBranchId, setUserBranchId] = useState([])
  const [isToggled, setIsToggled] = useState(false)
  const [isCallsToggled, setIscallsToggled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState("All")
  const [selectedCompanyBranch, setselectedCompanyBranch] = useState(null)
  const [selectedBranchName, setselectedBranchName] = useState(null)
  const [expiredCustomerCalls, setExpiredCustomerCalls] = useState([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedUserName, setselecteduserName] = useState(null)
  const [selectedCategory, setselectedCategory] = useState(null)
  const [selectedDatapopup, setselectedDataPopup] = useState({})
  const now = new Date()
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()))
  const [periodMode, setperiodMode] = useState("all")
  const [targetData, settargetData] = useState([])
  const [performanceopenModal, setperformanceOpenModal] = useState(false)
  const [productlist, setproductList] = useState([])
  const [activeUserId, setActiveUserId] = useState(null)
  const [achievedproducts, setacheivedProducts] = useState([])
  const [selectedPeriod, setselectedPeriod] = useState("")
  const filterRef = useRef(null)
  // const { data: branches } = UseFetch("/branch/getBranch")
  const navigate = useNavigate()
  const { data: branchProduct } = UseFetch(
    selectedCompanyBranch &&
      `/product/getallbranchProduct?branch=${selectedCompanyBranch}`
  )
  useEffect(() => {
    if (selectedCategory) {
      const Datas = targetData?.userWiseResults

      const filteredList = branchProduct
        .filter(
          (item) =>
            item.selected?.some(
              (selectedItem) =>
                String(selectedItem.category_id) ===
                String(selectedCategory?.Id)
            ) || String(item.category_id) === String(selectedCategory?.Id)
        )
        .map((item) => item.productName || item.serviceName)
      setproductList(filteredList)

      const filteredselectedCategory = Datas.flatMap(
        (user) => user.categories || []
      ).filter((item) => item.categoryId === selectedCategory?.Id)
      const summary = filteredselectedCategory.reduce(
        (acc, cur) => {
          acc.target += Number(cur.target || 0)
          acc.achieved += Number(cur.achieved || 0)
          acc.balance += Number(cur.balance || 0)
          return acc
        },
        { target: 0, achieved: 0, balance: 0 }
      )
      setselectedDataPopup(summary)
      if (filteredselectedCategory && filteredselectedCategory.length) {
        setacheivedProducts((prev) => [
          ...prev,
          ...filteredselectedCategory.flatMap((item) =>
            (item?.products || []).map((product) => ({
              productname: product.name,
              amount: product.achieved
            }))
          )
        ])
      } else {
        setacheivedProducts([])
      }
    }
  }, [targetData])
  useEffect(() => {
    const now = new Date()

    const startOfMonthUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0)
    )

    const endOfMonthUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 0, 0, 0, 0)
    )
    setDates({
      startDate: startOfMonthUTC.toISOString(),
      endDate: endOfMonthUTC.toISOString()
    })
  }, [])
  useEffect(() => {
    const userData = localStorage.getItem("user")
    const user = JSON.parse(userData)
    user.selected.forEach((branch) =>
      setUserBranch((prev) => [
        ...prev,
        { id: branch.branch_id, branchName: branch.branchName }
      ])
    )
    setselectedCompanyBranch(user.selected[0].branch_id)
    setUser(user)
  }, [])

  useEffect(() => {
    if (callList && callList.length > 0) {
      const customerSummaries = callList
        .filter(
          (customer) =>
            selectedBranch === "All" ||
            customer?.callregistration?.some((call) =>
              call?.branchName?.includes(selectedBranchName)
            )
        )
        .map((customer) => {
          const totalCalls = customer.callregistration.length
          const solvedCalls = customer.callregistration.filter(
            (call) => call.formdata.status === "solved"
          ).length

          const pendingCalls = totalCalls - solvedCalls
          const today = new Date().toISOString().split("T")[0]

          const todaysCalls = customer.callregistration.filter(
            (call) =>
              new Date(call?.timedata?.startTime)
                .toISOString()
                .split("T")[0] === today
          ).length
          // Sort calls by start time (latest first)
          const sortedCalls = [...customer.callregistration].sort(
            (a, b) =>
              new Date(b?.timedata?.startTime) -
              new Date(a?.timedata?.startTime)
          )

          // Extract unique last 3 mobile numbers (incomingNumber)
          const uniqueIncomingNumbers = []
          for (const call of sortedCalls) {
            const num = call?.formdata?.incomingNumber
            if (num && !uniqueIncomingNumbers.includes(num)) {
              uniqueIncomingNumbers.push(num)
            }
            if (uniqueIncomingNumbers.length === 3) break
          }
          // Extract unique last 3 mobile numbers (incomingNumber)
          const uniqueSerialNumbers = []
          for (const call of customer.callregistration) {
            const license = call?.license
            if (license && !uniqueSerialNumbers.includes(license)) {
              uniqueSerialNumbers.push(license)
            }
          }

          return {
            customerId: customer._id,
            customerName: customer.customerName,
            totalCalls,
            solvedCalls,
            pendingCalls,
            todaysCalls,
            mobileNumbers: uniqueIncomingNumbers,
            serialNumbers: uniqueSerialNumbers
          }
        })
      if (customerSummaries) {
        setExpiredCustomerCalls(customerSummaries)
        setcachedcallsummary(customerSummaries)
        setLoading(false)
      }
    }
  }, [callList])
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    setHasMounted(true) // Set this to true AFTER the first render
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim())
      setPagination((current) => ({ ...current, page: 1 }))
    }, 300)
    return () => clearTimeout(timeout)
  }, [searchTerm])

  useEffect(() => {
    if (!hasMounted) return
    const controller = new AbortController()
    const fetchExpiryRegisterList = async () => {
      try {
        let endpoint = ""
        let method = "get" // Default to GET method
        let payload = null // Initialize payload as null (for GET request)

        if (isCallsToggled) {
          // When calls are toggled, use POST request and send expiredCustomerIds as the payload
          endpoint = "/customer/getallExpiredCustomerCalls"
          payload = {
            expiredCustomerId,
            isAdmin: user.role === "Admin" ? true : false,
            startDate: dates.startDate,
            endDate: dates.endDate,
            userBranchId
          } // Send as body in POST request
          method = "post" // Change method to POST
        } else {
          const params = new URLSearchParams({
            filterType: expiryFilterType,
            page: String(pagination.page),
            limit: "25",
            search: debouncedSearch
          })
          if (isToggled) params.set("nextmonthReport", "true")
          else {
            params.set("startDate", dates.startDate)
            params.set("endDate", dates.endDate)
          }
          if (selectedBranch !== "All") params.set("branchId", selectedBranch)
          endpoint = `/customer/getallExpiryregisterCustomer?${params.toString()}`
          // When calls are not toggled, use GET request without a payload
          // endpoint = "/customer/getallExpiryregisterCustomer"
        }

        // Make the API request using either GET or POST
        const response = method === "get"
          ? await api.get(endpoint, { signal: controller.signal })
          : await api.post(endpoint, payload, { signal: controller.signal })

        const data = response.data
        if (data) {
          if (isCallsToggled) {
            if (selectedBranch === "All") {
              setCallList(data.calls)
              setcachedcallsummary(data.calls)
            } else {
              const filteredCalls = data.calls.filter((call) =>
                call?.callregistration?.some(
                  (registration) =>
                    registration?.branchName === selectedBranchName
                )
              )
              setCallList(filteredCalls)
              setcachedcallsummary(data.calls)
            }
          } else {
            setcachedcustomerSummary(data.data)
            setexpiryRegisterList(data.data)
            setPagination((current) => {
              const next = { ...current, ...(data.pagination || {}) }
              return current.page === next.page &&
                current.total === next.total &&
                current.totalPages === next.totalPages
                ? current
                : next
            })

            const expiredCustomerIds = data.data.map((customer) => customer._id)
            setExpiredCustomerId(expiredCustomerIds)
          }
          setLoading(false)
        }
      } catch (error) {
        if (error.name === "CanceledError" || error.code === "ERR_CANCELED") return
        setLoading(false)
        console.error("Error fetching user list:", error)
      }
    }

    if (dates && dates.startDate && dates.endDate) {
      setLoading(true)
      fetchExpiryRegisterList()
      setCallList([])
      setexpiryRegisterList([])
    }
    return () => controller.abort()
  }, [isCallsToggled, isToggled, dates, userBranchId, expiryFilterType, debouncedSearch, pagination.page, selectedBranch])
  useEffect(() => {
    if (isModalOpen && selectedCustomer && isCallsToggled) {
      const customerData = callList
        .filter((customer) => customer._id === selectedCustomer) // Filter for the selected customer
        .map((customer) => {
          const today = new Date().toISOString().slice(0, 10) // Get today's date in YYYY-MM-DD format

          // Get all calls for the selected customer
          const allCalls = customer.callregistration.map((call) => call)

          // Calculate summary counts
          const totalCalls = allCalls.length
          const solvedCalls = allCalls.filter(
            (call) => call.formdata?.status === "solved"
          ).length
          const pendingCalls = totalCalls - solvedCalls
          const todaysCalls = allCalls.filter((call) => {
            const callDate = new Date(call?.timedata?.startTime)
              .toISOString()
              .split("T")[0] // Extracts only the date
            return callDate === today
          }).length

          return {
            customerName: customer.customerName,
            totalCalls,
            solvedCalls,
            pendingCalls,
            todaysCalls,
            allCalls // Detailed call records for listing in a table
          }
        })[0] // Assuming there's only one customer with this name

      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().slice(0, 10)
      // Sort calls: pending calls first, today's calls second, and solved calls last
      const sortedCalls = customerData.allCalls.sort((a, b) => {
        const isAPending = a.formdata?.status === "pending"
        const isBPending = b.formdata?.status === "pending"
        const isAToday = a.timedata?.startTime?.slice(0, 10) === today
        const isBToday = b.timedata?.startTime?.slice(0, 10) === today
        const isASolved = a.formdata?.status === "solved"
        const isBSolved = b.formdata?.status === "solved"

        if (isAPending && !isBPending) return -1
        if (!isAPending && isBPending) return 1
        if (isAToday && !isBToday) return -1
        if (!isAToday && isBToday) return 1
        if (isASolved && !isBSolved) return 1
        if (!isASolved && isBSolved) return -1

        return 0
      })

      setnoofCalls(customerData)
      setCalls(sortedCalls)
    }
  }, [isModalOpen, selectedCustomer])

  const handleChange = (id, name) => {
    setSelectedBranch(id)

    setselectedBranchName(name)
    if (id === "All") {
      setexpiryRegisterList(cachedcustomerSummary)
    } else {
      let filtered = []
      if (isCallsToggled) {
        filtered = cachedcallsummary
          .filter((customer) =>
            customer?.callregistration?.some((call) =>
              call?.branchName?.includes(name)
            )
          )
          .map((customer) => {
            const totalCalls = customer.callregistration.length
            const solvedCalls = customer.callregistration.filter(
              (call) => call.formdata.status === "solved"
            ).length

            const pendingCalls = totalCalls - solvedCalls
            const today = new Date().toISOString().split("T")[0]

            const todaysCalls = customer.callregistration.filter(
              (call) =>
                new Date(call?.timedata?.startTime)
                  .toISOString()
                  .split("T")[0] === today
            ).length
            // Sort calls by start time (latest first)
            const sortedCalls = [...customer.callregistration].sort(
              (a, b) =>
                new Date(b?.timedata?.startTime) -
                new Date(a?.timedata?.startTime)
            )

            // Extract unique last 3 mobile numbers (incomingNumber)
            const uniqueIncomingNumbers = []
            for (const call of sortedCalls) {
              const num = call?.formdata?.incomingNumber
              if (num && !uniqueIncomingNumbers.includes(num)) {
                uniqueIncomingNumbers.push(num)
              }
              if (uniqueIncomingNumbers.length === 3) break
            }
            // Extract unique last 3 mobile numbers (incomingNumber)
            const uniqueSerialNumbers = []
            for (const call of customer.callregistration) {
              const license = call?.license
              if (license && !uniqueSerialNumbers.includes(license)) {
                uniqueSerialNumbers.push(license)
              }
            }

            return {
              customerId: customer._id,
              customerName: customer.customerName,
              totalCalls,
              solvedCalls,
              pendingCalls,
              todaysCalls,
              mobileNumbers: uniqueIncomingNumbers,
              serialNumbers: uniqueSerialNumbers
            }
          })

        setExpiredCustomerCalls(filtered)
      } else {
        filtered = cachedcustomerSummary.filter((customer) =>
          customer.selected.some((selection) =>
            id.includes(selection.branch_id)
          )
        )
        setexpiryRegisterList(filtered)
      }
    }
  }
  const handleSelectedUser = (category, userId, userName) => {
    setActiveUserId(userId)
    setselecteduserName(userName)
    setselectedCategory({
      Id: category.Id,
      categoryName: category.categoryName
    })
    const filteredloggedUserItem = targetData?.userWiseResults.filter(
      (item) => item.userId === userId
    )
    const filteredselectedCategory =
      filteredloggedUserItem[0].categories.filter(
        (item) => item.categoryId === category.Id
      )
    const summary = filteredselectedCategory.reduce(
      (acc, cur) => {
        acc.target += Number(cur.target || 0)
        acc.achieved += Number(cur.achieved || 0)
        acc.balance += Number(cur.balance || 0)
        return acc
      },
      { target: 0, achieved: 0, balance: 0 }
    )

    setselectedDataPopup(summary)
    if (filteredselectedCategory && filteredselectedCategory.length) {
      setacheivedProducts(
        filteredselectedCategory.flatMap((item) =>
          (item.products || []).map((product) => ({
            productname: product.name,
            amount: product.achieved
          }))
        )
      )
    } else {
      setacheivedProducts([])
    }
  }
  const handleMoreClick = (id, name) => {
    const Datas = targetData?.userWiseResults
    const filteredList = branchProduct
      .filter(
        (item) =>
          item.selected?.some(
            (selectedItem) => String(selectedItem.category_id) === String(id)
          ) || String(item.category_id) === String(id)
      )
      .map((item) => item.productName || item.serviceName)
    setproductList(filteredList)
    setselectedCategory({ Id: id, categoryName: name })

    const filteredselectedCategory = Datas.flatMap(
      (user) => user.categories || []
    ).filter((item) => item.categoryId === id)
    const summary = filteredselectedCategory.reduce(
      (acc, cur) => {
        acc.target += Number(cur.target || 0)
        acc.achieved += Number(cur.achieved || 0)
        acc.balance += Number(cur.balance || 0)
        return acc
      },
      { target: 0, achieved: 0, balance: 0 }
    )
    setselectedDataPopup(summary)
    if (filteredselectedCategory && filteredselectedCategory.length) {
      setacheivedProducts((prev) => [
        ...prev,
        ...filteredselectedCategory.flatMap((item) =>
          (item?.products || []).map((product) => ({
            productname: product.name,
            amount: product.achieved
          }))
        )
      ])
    } else {
      setacheivedProducts([])
    }
    setperformanceOpenModal(true)
  }
  const toggleFilter = () => setIsFilterOpen(!isFilterOpen)

  const toggle = () => {
    setexpiryRegisterList([])
    setLoading(true)
    setIsToggled(!isToggled)
    setIscallsToggled(false)
  }
  const callstoggle = () => {
    setexpiryRegisterList([])
    setLoading(true)
    setIscallsToggled(!isCallsToggled)
    setIsToggled(false)
  }

  const openModal = async (id) => {
    setSelectedCustomer(id)
    setIsModalOpen(true)
    if (isCallsToggled) return
    setIsDetailLoading(true)
    try {
      const response = await api.get(
        `/customer/getallExpiryregisterCustomer?customerId=${id}`
      )
      setIndividualData(response.data.data)
    } catch (error) {
      console.error("Unable to load customer details", error)
    } finally {
      setIsDetailLoading(false)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedCustomer(null)
    setIndividualData([])
  }
  const EXPIRY_FILTER_OPTIONS = [
    { value: "all", label: "All Expiry Types", hint: "Show every date column" },
    { value: "amc", label: "AMC Expiry", hint: "Filter by AMC end date" },
    { value: "tuv", label: "TUV Expiry", hint: "Filter by TUV expiry date" },
    {
      value: "license",
      label: "License Expiry",
      hint: "Filter by license expiry date"
    }
  ]
  const calculateRemainingDays = (expiryDate) => {
    if (!expiryDate) return "N/A"
    const expiry = parseISO(expiryDate) // Parse the expiry date
    const today = new Date() // Get current date
    const totalDays = differenceInDays(expiry, today) // Calculate total days difference

    if (totalDays <= 0) return "Expired" // If the date is past or today

    const months = Math.floor(totalDays / 30) // Approximate months by dividing by 30
    const days = totalDays % 30 // Remaining days after months

    let result = ""
    if (months > 0) result += `${months} month${months > 1 ? "s" : ""} `
    if (days > 0) result += `${days} day${days > 1 ? "s" : ""}`

    return result.trim()
  }
  const handleShowMore = (customerId) => {
    setShowFullAddress((prevState) => ({
      ...prevState,
      [customerId]: !prevState[customerId] // Toggle the state for the specific customer
    }))
  }

  const truncateAddress = (address) => {
    const maxLength = 20 // Define how many characters to show before truncating
    return address?.length > maxLength
      ? `${address?.slice(0, maxLength)}...`
      : address
  }
  const hasData = isCallsToggled
    ? expiredCustomerCalls?.length > 0
    : expiredCustomerList?.length > 0
  const customerDetailFields = [
    { label: "Customer Name", value: individualData.customerName, Icon: User, tone: "bg-blue-50 text-blue-500" },
    { label: "Pincode", value: individualData.pincode, Icon: Hash, tone: "bg-violet-50 text-violet-500" },
    { label: "City", value: individualData.city, Icon: Building2, tone: "bg-orange-50 text-orange-500" },
    { label: "Email", value: individualData.email, Icon: Mail, tone: "bg-emerald-50 text-emerald-500" },
    { label: "Address 1", value: individualData.address1, Icon: MapPin, tone: "bg-pink-50 text-pink-500" },
    { label: "Mobile No", value: individualData.mobile, Icon: Phone, tone: "bg-green-50 text-green-500" },
    { label: "Address 2", value: individualData.address2, Icon: MapPin, tone: "bg-blue-50 text-blue-500" },
    { label: "State", value: individualData.state, Icon: Building2, tone: "bg-sky-50 text-sky-500" },
    { label: "Country", value: individualData.country, Icon: Globe2, tone: "bg-orange-50 text-orange-500" },
    { label: "Landline No", value: individualData.landline, Icon: Phone, tone: "bg-pink-50 text-pink-500" },
    { label: "Status", value: individualData.isActive ? "Active" : "Inactive", Icon: Landmark, tone: "bg-amber-50 text-amber-500" }
  ]
  const renderNameTooltip = (value, align = "left") => {
    const text = value || "N/A"
    const showTooltip = (event) => {
      const rect = event.currentTarget.getBoundingClientRect()
      setActiveNameTooltip({
        text,
        x: event.clientX || rect.left,
        y: event.clientY || rect.bottom
      })
    }

    return (
      <span
        className={`block w-full max-w-[12rem] cursor-pointer truncate focus:outline-none ${align === "center" ? "mx-auto" : ""}`}
        tabIndex={0}
        onMouseEnter={showTooltip}
        onMouseMove={showTooltip}
        onMouseLeave={() => setActiveNameTooltip(null)}
        onFocus={showTooltip}
        onBlur={() => setActiveNameTooltip(null)}
      >
        {text}
      </span>
    )
  }
  return (
    <div className="h-full bg-[#ADD8E6] overflow-hidden">
      <div className="flex h-full flex-row">
        <div className="flex flex-1 flex-col overflow-hidden">
          {loading && (
            <BarLoader
              cssOverride={{ width: "100%", height: "4px" }} // Tailwind's `h-4` corresponds to `16px`
              color="#4A90E2" // Change color as needed
            />
          )}
          <div className="flex min-h-0 flex-1 flex-col bg-[#ADD8E6]">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="w-full shrink-0 sticky top-0 z-20 px-3 pb-1 pt-1">
                <div className="rounded-lg border border-white/70 bg-white/90 p-2 shadow-[0_8px_22px_rgba(15,23,42,0.07)] backdrop-blur">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-blue-500/20">
                        <Calendar size={14} />
                      </span>
                      <div className="flex min-w-0 items-center gap-2">
                        <h1 className="truncate text-sm font-bold text-slate-900 md:text-base">
                          {isToggled
                            ? isCallsToggled
                              ? "Upcoming Month Expired Customer Calls"
                              : "Upcoming Month Expired Customers"
                            : isCallsToggled
                              ? "Expired Customer Calls"
                              : "Expired Customers"}
                        </h1>
                        <span className="hidden shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 xl:inline">Renewal report</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 rounded-md border border-blue-100 bg-blue-50 px-2 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shadow-[0_0_0_3px_rgba(59,130,246,0.14)]" />
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-wide text-blue-600">{isCallsToggled ? "Calls" : "Customers"}</p>
                        <p className="text-sm font-bold leading-4 text-blue-950">{isCallsToggled ? expiredCustomerCalls.length : pagination.total}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-1 border-t border-slate-100 pt-1">
                    <div className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-[12rem_minmax(12rem,1fr)_minmax(24rem,1.35fr)_auto]">
                    <div className="min-w-0">
                      <BranchDropdown
                        branches={userBranch}
                        branchSelected={selectedBranch}
                        onBranchChange={handleChange}
                        label="Branch"
                        labletrue={true}
                      />
                    </div>

                    <label className="relative flex min-w-0 flex-col gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Search
                      <svg
                        className="absolute bottom-2.5 left-3 h-4 w-4 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search customers..."
                        className="h-8 w-full rounded-md border border-gray-300 bg-white py-1 pl-10 pr-4 text-sm normal-case tracking-normal shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                      />
                    </label>

                    <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                      {dates && dates.startDate && (
                        <MyDatePicker
                          setDates={setDates}
                          dates={dates}
                          fullWidth={true}
                        />
                      )}
                    </div>

                  <div className="relative self-end" ref={filterRef}>
                    {/* Filter Icon Button */}
                    <button
                      onClick={toggleFilter}
                      className="flex h-8 w-full items-center justify-center gap-1 rounded-md border border-gray-300 bg-white px-3 text-gray-700 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 xl:w-auto"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-3 3v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                        />
                      </svg>
                      <span className="text-xs font-medium hidden sm:inline">
                        Filters
                      </span>
                      {expiryFilterType !== "all" && (
                        <span className="ml-0.5 inline-flex items-center justify-center w-1.5 h-1.5 rounded-full bg-teal-500" />
                      )}
                    </button>

                    {/* Dropdown Panel */}
                    {isFilterOpen && (
                      <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2.5 z-50 animate-in slide-in-from-top-2 duration-200">
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 pb-2 mb-1 border-b border-gray-100">
                          <h3 className="text-xs font-semibold text-gray-900">
                            Filters
                          </h3>
                          <button
                            onClick={toggleFilter}
                            className="text-gray-400 hover:text-gray-600 p-0.5 -m-0.5 rounded-md transition-colors"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>

                        {/* Upcoming Toggle */}
                        <div className="flex items-center justify-between px-4 py-1.5 border-b border-gray-100">
                          <span className="text-xs font-medium text-gray-700 leading-tight pr-2">
                            {isToggled
                              ? "Upcoming Month Expired"
                              : "Expired Customer"}
                          </span>
                          <button
                            onClick={toggle}
                            className={`w-9 h-[18px] ${
                              isToggled ? "bg-teal-500" : "bg-gray-300"
                            } rounded-full relative shrink-0 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 transition-colors duration-300`}
                          >
                            <div
                              className={`w-3.5 h-3.5 bg-white rounded-full shadow-md absolute top-[2px] left-[2px] transform transition-transform duration-300 ${
                                isToggled
                                  ? "translate-x-[18px]"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Calls Toggle */}
                        <div className="flex items-center justify-between px-4 py-1.5 border-b border-gray-100">
                          <span className="text-xs font-medium text-gray-700">
                            Customer Calls
                          </span>
                          <button
                            onClick={callstoggle}
                            className={`w-9 h-[18px] ${
                              isCallsToggled ? "bg-teal-500" : "bg-gray-300"
                            } rounded-full relative shrink-0 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 transition-colors duration-300`}
                          >
                            <div
                              className={`w-3.5 h-3.5 bg-white rounded-full shadow-md absolute top-[2px] left-[2px] transform transition-transform duration-300 ${
                                isCallsToggled
                                  ? "translate-x-[18px]"
                                  : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        {/* Expiry Type — compact segmented chips */}
                        <div className="px-4 pt-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">
                            Expiry Type
                          </p>
                          <div
                            role="radiogroup"
                            className="flex flex-wrap gap-1.5"
                          >
                            {EXPIRY_FILTER_OPTIONS.map((opt) => {
                              const selected = expiryFilterType === opt.value
                              return (
                                <label
                                  key={opt.value}
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium cursor-pointer border transition-colors ${
                                    selected
                                      ? "bg-teal-600 border-teal-600 text-white"
                                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="expiryFilterType"
                                    value={opt.value}
                                    checked={selected}
                                    onChange={() =>
                                      setExpiryFilterType(opt.value)
                                    }
                                    className="sr-only"
                                  />
                                  {opt.label}
                                </label>
                              )
                            })}
                          </div>
                        </div>

                        {/* Footer actions */}
                        <div className="flex items-center justify-between gap-2 px-4 pt-2 mt-2 border-t border-gray-100">
                          <button
                            onClick={() => setExpiryFilterType("all")}
                            className="text-[11px] font-medium text-gray-500 hover:text-gray-700 transition-colors"
                          >
                            Reset
                          </button>
                          <button
                            onClick={toggleFilter}
                            className="text-[11px] font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-md px-3 py-1 transition-colors"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                    </div>
                  </div>
                </div>
              </div>
             
              <div className="mt-2 flex min-h-0 flex-1 flex-col px-3 pb-3">
                {!hasData ? (
                  <NoDataAvailable />
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="min-h-0 flex-1 overflow-auto">
                      <table className="min-w-max whitespace-nowrap border-collapse text-sm text-left [&_tbody_td]:!py-2 [&_thead_th]:!py-2.5">
                        <thead className="sticky top-0 z-10">
                          {isCallsToggled &&
                          expiredCustomerCalls?.length > 0 ? (
                            <tr className="bg-slate-50/95 backdrop-blur supports-[backdrop-filter]:bg-slate-50/80">
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide">
                                Customer Name
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide">
                                Mobile No
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide">
                                License No
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Total Calls
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Solved
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Pending
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Today
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                View
                              </th>
                            </tr>
                          ) : (
                            <tr className="bg-slate-50/95 backdrop-blur supports-[backdrop-filter]:bg-slate-50/80 whitespace-nowrap">
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide">
                                Customer Name
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Mobile/Phn
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center ">
                                Product Name
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center whitespace-nowrap">
                                License No
                              </th>
                              {(expiryFilterType === "amc" ||
                                expiryFilterType === "all") && (
                                <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                  AMC End
                                </th>
                              )}

                              {(expiryFilterType === "all" ||
                                expiryFilterType === "tuv") && (
                                <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                  TUV Expiry
                                </th>
                              )}
                              {(expiryFilterType === "all" ||
                                expiryFilterType === "license") && (
                                <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                  License Expiry
                                </th>
                              )}

                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Status
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                Edit
                              </th>
                              <th className="px-5 py-3.5 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wide text-center">
                                View
                              </th>
                            </tr>
                          )}
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {isCallsToggled ? (
                            expiredCustomerCalls?.length > 0 ? (
                              expiredCustomerCalls.map((item) => (
                                <tr
                                  key={item._id || item.customerId}
                                  className="bg-white hover:bg-slate-50 transition-colors duration-150"
                                >
                                  <td className="px-5 py-3 text-slate-800 font-medium">
                                    {showFullAddress[
                                      item?.id || item?.customerId
                                    ] ? (
                                      <span>
                                        {item?.name || item?.customerName}
                                        <button
                                          onClick={() =>
                                            handleShowMore(
                                              item?.id || item?.customerId
                                            )
                                          }
                                          className="ml-1.5 text-indigo-600 hover:text-indigo-800 font-medium text-xs"
                                        >
                                          Show less
                                        </button>
                                      </span>
                                    ) : (
                                      <span>
                                        {truncateAddress(
                                          item?.name || item?.customerName
                                        )}
                                        {(item?.name || item?.customerName)
                                          ?.length > 20 && (
                                          <button
                                            onClick={() =>
                                              handleShowMore(
                                                item?.id || item?.customerId
                                              )
                                            }
                                            className="ml-1.5 text-indigo-600 hover:text-indigo-800 font-medium text-xs"
                                          >
                                            ...more
                                          </button>
                                        )}
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-5 py-3 text-slate-600">
                                    {item.mobileNumbers &&
                                    item.mobileNumbers.length > 0 ? (
                                      <div className="flex flex-col gap-0.5">
                                        {item.mobileNumbers.map((num, idx) => (
                                          <span
                                            key={idx}
                                            className="block tabular-nums"
                                          >
                                            {num}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-slate-400">
                                        N/A
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-5 py-3 text-slate-600">
                                    {item.serialNumbers &&
                                    item.serialNumbers.length > 0 ? (
                                      <div className="flex flex-col gap-0.5">
                                        {item.serialNumbers.map((num, idx) => (
                                          <span key={idx} className="block">
                                            {num}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-slate-400">
                                        N/A
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-5 py-3 text-center text-slate-700 font-semibold tabular-nums">
                                    {item.callstatus?.totalCall ||
                                      item.totalCalls ||
                                      "0"}
                                  </td>
                                  <td className="px-5 py-3 text-center">
                                    <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold tabular-nums">
                                      {item.callstatus?.solvedCalls ||
                                        item.solvedCalls ||
                                        "0"}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 text-center">
                                    <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold tabular-nums">
                                      {item.callstatus?.pendingCalls ||
                                        item.pendingCalls ||
                                        "0"}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 text-center text-slate-700 tabular-nums">
                                    {item.todaysCalls || "0"}
                                  </td>
                                  <td className="px-5 py-3 text-center">
                                    <button
                                      onClick={() =>
                                        openModal(
                                          isToggled
                                            ? item.name
                                            : item.customerId
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                                    >
                                      View Calls
                                    </button>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan="8"
                                  className="text-center py-10 text-slate-400"
                                >
                                  No data available
                                </td>
                              </tr>
                            )
                          ) : (
                            expiredCustomerList?.map((customer) =>
                              customer.selected?.length > 0 ? (
                                customer.selected.map((item, index) => (
                                  <tr
                                    key={`${customer._id}-${index}`}
                                    className="bg-white hover:bg-slate-50 transition-colors duration-150"
                                  >
                                    <td className="px-5 py-3 text-slate-800 font-medium">
                                      {renderNameTooltip(customer.customerName)}
                                    </td>
                                    <td className="px-5 py-3 text-center text-slate-600 tabular-nums">
                                      {customer.mobile || "N/A"}
                                    </td>
                                    <td className="px-5 py-3 text-center text-slate-600">
                                      {renderNameTooltip(item.productName, "center")}
                                    </td>
                                    <td className="px-5 py-3 text-center text-slate-600">
                                      {item.licensenumber || "N/A"}
                                    </td>
                                    {(expiryFilterType === "all" ||
                                      expiryFilterType === "amc") && (
                                      <td className="px-5 py-3 text-center min-w-40 text-slate-600 tabular-nums">
                                        {item.amcendDate
                                          ? new Date(
                                              item.amcendDate
                                            ).toLocaleDateString("en-GB")
                                          : "N/A"}
                                      </td>
                                    )}

                                    {(expiryFilterType === "all" ||
                                      expiryFilterType === "tuv") && (
                                      <td className="px-5 py-3 text-center min-w-40 text-slate-600 tabular-nums">
                                        {item.tvuexpiryDate
                                          ? new Date(
                                              item.tvuexpiryDate
                                            ).toLocaleDateString("en-GB")
                                          : "N/A"}
                                      </td>
                                    )}
                                    {(expiryFilterType === "all" ||
                                      expiryFilterType === "license") && (
                                      <td className="px-5 py-3 text-center min-w-48 text-slate-600 tabular-nums">
                                        {item.licenseExpiryDate
                                          ? new Date(
                                              item.licenseExpiryDate
                                            ).toLocaleDateString("en-GB")
                                          : "N/A"}
                                      </td>
                                    )}

                                    <td className="px-5 py-3 text-center">
                                      {customer.isActive ? (
                                        <span
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                            customer.isActive === "Active" ||
                                            customer.isActive === true
                                              ? "bg-emerald-50 text-emerald-700"
                                              : "bg-rose-50 text-rose-700"
                                          }`}
                                        >
                                          <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                              customer.isActive === "Active" ||
                                              customer.isActive === true
                                                ? "bg-emerald-500"
                                                : "bg-rose-500"
                                            }`}
                                          />
                                          {customer.isActive === true
                                            ? "Active"
                                            : customer.isActive}
                                        </span>
                                      ) : (
                                        <span className="text-slate-400">
                                          N/A
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-5 py-3 text-center">
                                      <button
                                        onClick={() =>
                                          navigate(
                                            user.role === "Admin"
                                              ? "/admin/masters/customerEdit"
                                              : "/staff/masters/customerEdit",
                                            {
                                              state: {
                                                customerId: customer._id,
                                                index,
                                                navigatebackto:
                                                  user.role === "Admin"
                                                    ? "/admin/reports/expiry-register"
                                                    : "/staff/reports/expiry-register"
                                              }
                                            }
                                          )
                                        }
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                        aria-label="Edit customer"
                                      >
                                        <CiEdit className="text-lg" />
                                      </button>
                                    </td>
                                    <td className="px-5 py-3 text-center">
                                      <button
                                        onClick={() => openModal(customer._id)}
                                        className="inline-flex whitespace-nowrap items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                                      >
                                        Details
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr key={customer._id}>
                                  <td
                                    colSpan="11"
                                    className="text-center py-10 text-slate-400"
                                  >
                                    No Products Selected
                                  </td>
                                </tr>
                              )
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                    {!isCallsToggled && pagination.totalPages > 1 && (
                      <div className="flex shrink-0 items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
                        <span className="text-slate-500">
                          Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={pagination.page <= 1}
                            onClick={() => setPagination((value) => ({ ...value, page: value.page - 1 }))}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-50"
                          >
                            Previous
                          </button>
                          <button
                            type="button"
                            disabled={pagination.page >= pagination.totalPages}
                            onClick={() => setPagination((value) => ({ ...value, page: value.page + 1 }))}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-50"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-7xl">
            <div className="flex max-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl ring-1 ring-black/10">
              {!isCallsToggled && (
                <>
                  <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><User size={20} /></span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Customer profile</p>
                        <h1 className="mt-1 text-xl font-bold text-slate-900">Expired Customer Details</h1>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">Expiry review</span>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
                  {isDetailLoading ? (
                    <div className="flex min-h-0 flex-1 items-center justify-center text-sm font-medium text-slate-500">Loading customer details…</div>
                  ) : <>
                  <section className="shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800">Customer Summary</h2>
                        <p className="text-xs text-slate-500">Basic customer information</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCustomerDetailsExpanded((value) => !value)}
                        className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        {isCustomerDetailsExpanded ? "Hide Details" : "Show Details"}
                      </button>
                    </div>
                    {isCustomerDetailsExpanded && (
                      <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-4">
                        {customerDetailFields.map(({ label, value, Icon, tone }) => (
                          <div key={label} className="flex min-h-[64px] items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${tone}`}>
                              <Icon size={15} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs text-slate-500">{label}</p>
                              <p className="mt-1 break-words text-sm font-medium text-slate-800">{value || "N/A"}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <div className="mt-4">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">
                        Product Details List
                      </h3>
                    </div>
                    <div className="max-h-[42vh] overflow-auto rounded-xl border border-slate-200 bg-white text-center shadow-sm">
                      <table className="min-w-max w-full divide-y divide-slate-200 [&_th]:!px-3 [&_th]:!py-1.5 [&_td]:!px-3 [&_td]:!py-1.5">
                        <thead className="sticky top-0 z-30 bg-green-300 shadow-sm">
                          <tr>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              NO.
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Product Name
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Installed Date
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              License No
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              License expiry
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              License Remaing
                            </th>

                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amc startDate <br /> (D-M-Y)
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amc endDate <br /> (D-M-Y)
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amc Remaining
                            </th>

                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Tvu expiry
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Tvu Remaining
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              No.of Users
                            </th>
                            <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Version
                            </th>

                            {user.role === "Admin" && (
                              <>
                                <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Company Name
                                </th>
                                <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Branch Name
                                </th>
                                <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Product Amount
                                </th>
                                <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Tvu Amount
                                </th>
                                <th className="px-4 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Amc Amount
                                </th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {individualData?.selected?.map((product, index) => (
                            <tr key={index}>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {index + 1}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.productName}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(product?.customerAddDate)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.licensenumber}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(product?.licenseExpiryDate)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.licenseExpiryDate
                                  ? calculateRemainingDays(
                                      product?.licenseExpiryDate
                                    )
                                  : ""}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(product?.amcstartDate)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(product?.amcendDate)}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {calculateRemainingDays(product?.amcendDate)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.tvuexpiryDate}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.tvuexpiryDate
                                  ? formatDate(product?.tvuexpiryDate)
                                  : ""}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.noofusers}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {product?.version}
                              </td>
                              {user.role === "Admin" && (
                                <>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                    {product?.companyName}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                    {product?.branchName}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                    {product?.productAmount}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                    {product?.tvuAmount}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                    {product?.amcAmount}
                                  </td>
                                </>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  </>}
                  </div>
                </>
              )}
              {isCallsToggled && (
                <>
                  {/* <Tiles datas={registeredcalllist?.alltokens} /> */}
                  <div className="flex justify-center text-2xl font-semibold ">
                    <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-pink-600">
                      {" "}
                      {`${noofCalls.customerName}`}
                    </h1>
                  </div>
                  <hr className="border-t-2 border-gray-300 mb-2 " />
                  <div className="flex justify-around mt-4">
                    <Tiles
                      title="Pending Calls"
                      // count={result?.pendingCalls || customerCalls?.pendingCalls}
                      count={noofCalls?.pendingCalls ?? 0}
                      style={{
                        background: `linear-gradient(135deg, rgba(255, 0, 0, 1), rgba(255, 128, 128, 1))` // Adjust gradient here
                      }}
                      // onClick={() => {
                      //   setActiveFilter("Pending")
                      //   setFilteredCalls(applyFilter()) // Update filteredCalls when tile is clicked
                      // }}
                    />

                    <Tiles
                      title="Solved Calls"
                      color="bg-green-500"
                      // count={result?.solvedCalls ?? 0 || customerCalls?.solvedCalls??0}
                      count={noofCalls?.solvedCalls ?? 0}
                      style={{
                        background: `linear-gradient(135deg, rgba(0, 140, 0, 1), rgba(128, 255, 128,1 ))`
                      }}
                      // onClick={() => {
                      //   setActiveFilter("Solved")

                      //   setFilteredCalls(applyFilter()) // Update filteredCalls when tile is clicked
                      // }}
                    />

                    <Tiles
                      title="Today's Calls"
                      color="bg-yellow-500"
                      count={noofCalls?.todaysCalls ?? 0}
                      style={{
                        background: `linear-gradient(135deg, rgba(255, 255, 1, 1), rgba(255, 255, 128, 1))`
                      }}
                    />
                  </div>
                  <h1 className="text-black">{individualData?.customerName}</h1>
                  <div className="overflow-y-auto overflow-x-auto max-h-60 sm:max-h-80 md:max-h-[380px] lg:max-h-[398px] shadow-md rounded-lg mt-2 ">
                    <table className="divide-y divide-gray-200 w-full text-center">
                      <thead className="bg-purple-300 sticky top-0 z-30 ">
                        <tr>
                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Token No
                          </th>

                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Product Name
                          </th>
                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            License No
                          </th>

                          <th className="px-10 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Start <br />
                            (D-M-Y)
                          </th>
                          <th className="px-10 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            End <br />
                            (D-M-Y)
                          </th>
                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Incoming No
                          </th>
                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Status
                          </th>

                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Attended By
                          </th>
                          <th className="px-2 py-3 border-b border-gray-300 text-sm text-center whitespace-nowrap">
                            Completed By
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-gray-200">
                        {Calls.map((call) => {
                          const startTimeRaw = call?.timedata?.startTime
                          const callDate = startTimeRaw
                            ? new Date(startTimeRaw.split(" ")[0])
                                .toISOString()
                                .split("T")[0]
                            : null
                          const today = new Date().toISOString().split("T")[0]

                          const isToday = callDate === today
                          const isCompletedToday =
                            call?.formdata?.status === "solved"
                          const isPast = callDate < today

                          // Determine row color based on conditions
                          const rowColor = isCompletedToday
                            ? "linear-gradient(135deg, rgba(0, 140, 0, 1), rgba(128, 255, 128, 1))"
                            : isToday
                              ? "linear-gradient(135deg,rgba(255,255,1,1),rgba(255,255,128,1))"
                              : isPast
                                ? "linear-gradient(135deg,rgba(255,0,0,1),rgba(255,128,128,1))"
                                : ""

                          return (
                            <>
                              <tr
                                key={call._id}
                                style={{ background: rowColor }}
                                className="border border-b-0 "
                              >
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.timedata?.token}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.product?.productName}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.license}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {new Date(
                                    call?.timedata?.startTime
                                  ).toLocaleDateString("en-GB", {
                                    timeZone: "UTC",
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric"
                                  })}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.formdata?.status === "solved"
                                    ? new Date(
                                        call?.timedata?.endTime
                                      ).toLocaleDateString("en-GB", {
                                        timeZone: "UTC",
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric"
                                      })
                                    : ""}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.formdata?.incomingNumber}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.formdata?.status}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {Array.isArray(call?.formdata?.attendedBy)
                                    ? call?.formdata?.attendedBy
                                        .map(
                                          (attendee) =>
                                            attendee?.callerId?.name ||
                                            attendee?.name
                                        )
                                        .join(", ")
                                    : call?.formdata?.attendedBy?.callerId
                                        ?.name ||
                                      call?.formdata?.attendedBy ||
                                      call?.formdata?.attendedBy?.name}
                                </td>
                                <td className="px-2 py-2 text-sm w-12 text-[#010101]">
                                  {call?.formdata?.status === "solved"
                                    ? Array.isArray(call?.formdata?.completedBy)
                                      ? call?.formdata?.completedBy.map(
                                          (attendee) =>
                                            attendee?.callerId?.name ||
                                            attendee?.name
                                        )
                                      : call?.formdata?.completedBy?.callerId
                                          ?.name ||
                                        call?.formdata?.completedBy ||
                                        call?.formdata?.completedBy?.name
                                    : ""}
                                </td>
                              </tr>
                              <tr
                                className={`text-center border-t-0 border-gray-300 ${
                                  call?.formdata?.status === "solved"
                                    ? "bg-[linear-gradient(135deg,_rgba(0,140,0,1),_rgba(128,255,128,1))]"
                                    : call?.formdata?.status === "pending"
                                      ? callDate === today
                                        ? "bg-[linear-gradient(135deg,_rgba(255,255,1,1),_rgba(255,255,128,1))]"
                                        : "bg-[linear-gradient(135deg,_rgba(255,0,0,1),_rgba(255,128,128,1))]"
                                      : "bg-[linear-gradient(135deg,_rgba(255,0,0,1),_rgba(255,128,128,1))]"
                                }`}
                                style={{ height: "5px" }}
                              >
                                <td
                                  colSpan="4"
                                  className="py-2 px-8 text-sm text-black text-left"
                                >
                                  <strong>Description:</strong>{" "}
                                  {call?.formdata?.description || "N/A"}
                                </td>

                                <td
                                  colSpan="2"
                                  className="py-2 px-8 text-sm text-black text-left"
                                >
                                  <strong>Duration:</strong>{" "}
                                  <span className="ml-2">
                                    {`${Math.floor(
                                      (new Date(
                                        call?.formdata?.status === "solved"
                                          ? call.timedata?.endTime // Use end date if the call is solved
                                          : new Date().setHours(0, 0, 0, 0) // Use today's date at midnight if not solved
                                      ) -
                                        new Date(
                                          new Date(
                                            call.timedata?.startTime
                                          ).setHours(0, 0, 0, 0)
                                        )) /
                                        (1000 * 60 * 60 * 24)
                                    )} days`}
                                  </span>
                                  <span className="ml-1">
                                    {call?.timedata?.duration || "N/A"}
                                  </span>
                                </td>
                                <td
                                  colSpan="6"
                                  className="py-2 px-12 text-sm text-black text-right"
                                >
                                  <strong>Solution:</strong>{" "}
                                  {call?.formdata?.solution || "N/A"}
                                </td>
                              </tr>
                            </>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
                <button
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                  onClick={closeModal}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <PerformanceModal
        modalOpen={performanceopenModal}
        splitType={targetData?.selectedMeasurementType}
        selectedperiod={selectedPeriod}
        allperiods={targetData?.periods}
        onselectedPeriodChange={(val, val2) => {
          setSelectedMonth(val2)
          setselectedPeriod(val)
        }}
        onMonthChange={(val) => {
          setacheivedProducts([])
          setselectedDataPopup([])
          setperiodMode(val)
          setselecteduserName(null)
        }}
        onYearChange={(val) => {
          setacheivedProducts([])
          setselectedDataPopup([])
          setSelectedYear(val)
          setselecteduserName(null)
        }}
        productlist={productlist}
        onClose={() => {
          setselecteduserName(null)
          setacheivedProducts([])
          setperformanceOpenModal(false)
          setActiveUserId(null)
        }}
        selectedMonth={periodMode}
        selectedYear={selectedYear}
        summary={{
          target: selectedDatapopup?.target,
          achieved: selectedDatapopup?.achieved,
          balance:
            selectedDatapopup?.achieved > selectedDatapopup?.target
              ? 0
              : selectedDatapopup?.balance
        }}
        products={achievedproducts}
        targetData={targetData?.userWiseResults}
        loggedUser={user}
        selectedUser={selectedUserName}
        category={selectedCategory}
        handleSelectedUser={handleSelectedUser}
        activeUserId={activeUserId}
      />
      {activeNameTooltip &&
        createPortal(
          <div
            role="tooltip"
            className="pointer-events-none fixed z-[9999] max-w-xs rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium leading-relaxed text-white shadow-xl ring-1 ring-slate-700/60"
            style={{ left: activeNameTooltip.x + 12, top: activeNameTooltip.y + 12 }}
          >
            {activeNameTooltip.text}
          </div>,
          document.body
        )}
    </div>
  )
}

export default ExpiredCustomer
