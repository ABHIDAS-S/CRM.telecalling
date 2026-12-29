import { useEffect, useMemo, useRef, useState } from "react"
import UseFetch from "../../hooks/useFetch"
import Breadcrumb from "../../components/common/Breadcrumb"
import { useLocation, useNavigate } from "react-router-dom"
import { LeadhistoryModal } from "../../components/primaryUser/LeadhistoryModal"
import SkeletonTable from "../../components/loader/SkeletonTable"
import NodataAvailable from "../../components/NodataAvailable"
import MyDatePicker from "../../components/common/MyDatePicker"
import { CustomSelect } from "../../components/common/CustomSelect"
import api from "../../api/api"
import {
  Mail,
  MessageSquareText,
  Settings,
  User,
  Users,
  Send,
  TrendingUp,
  Menu,
  ChevronLeft,
  ChevronRight,
  Eye,
  IndianRupee,
  ChevronDown,
  BellRing,
  Search,
  X,
  SlidersHorizontal
} from "lucide-react"

import AdminHeader from "../../header/AdminHeader"
import StaffHeader from "../../header/StaffHeader"
import { StaticSidebar } from "../../components/primaryUser/StaticSidebar"
import { getLocalStorageItem } from "../../helper/localstorage"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useSelector } from "react-redux"

function CustomerNameTooltip({ value }) {
  const customerName = String(value || "-")

  return (
    <span className="group relative block min-w-0">
      <span className="block truncate font-medium text-slate-800">
        {customerName}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute left-0 top-[calc(100%+7px)] z-[100] w-max max-w-[calc(100vw-2rem)] translate-y-1 whitespace-normal break-words rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium normal-case tracking-normal text-white opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 sm:max-w-[420px]"
      >
        {customerName}
      </span>
    </span>
  )
}

function TextTooltip({ value, className = "", align = "left" }) {
  const text = String(value || "-")
  const alignmentClass = align === "right" ? "right-0" : "left-0"

  return (
    <span className="group relative block min-w-0">
      <span className={`block truncate ${className}`}>{text}</span>
      <span
        role="tooltip"
        className={`pointer-events-none invisible absolute ${alignmentClass} top-[calc(100%+6px)] z-[100] w-max max-w-[calc(100vw-2rem)] translate-y-1 whitespace-normal break-words rounded-md bg-black px-3 py-2 text-xs font-medium normal-case tracking-normal text-white opacity-0 shadow-lg transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 sm:max-w-[420px]`}
      >
        {text}
      </span>
    </span>
  )
}

export default function OwnLeadList() {
  const location = useLocation()
  const reduxSelectedBranch = useSelector(
    (state) => state.companyBranch.selectedBranch
  )
  const [tableData, setTableData] = useState([])
  const [loggedUser, setLoggedUser] = useState(null)
console.log(loggedUser?.role)
  const [selectedLeadId, setselectedLeadId] = useState(null)
  const [ownLead, setownLead] = useState(!!location?.state?.ownLead)
  const selecteduserBranch = reduxSelectedBranch
  const [showhistoryModal, sethistoryModal] = useState(false)
  const [historyList, setHistoryList] = useState([])
  const [openRow, setOpenRow] = useState(null)
  const [leadSearch, setLeadSearch] = useState("")
  const [debouncedLeadSearch, setDebouncedLeadSearch] = useState("")
  const [selectedProductFilter, setSelectedProductFilter] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("")
  const [leadStatusFilter, setLeadStatusFilter] = useState("live")
  const [completedDateBasis, setCompletedDateBasis] = useState("leadClosedDate")
  const [dates, setDates] = useState(() => {
    const today = new Date()
    return {
      startDate: new Date(today.getFullYear(), today.getMonth(), 1),
      endDate: new Date(today.getFullYear(), today.getMonth() + 1, 0)
    }
  })
  const [leadGrouping, setLeadGrouping] = useState("leadBy")
  const [selectedTaskFilter, setSelectedTaskFilter] = useState("")
  const [selectedTaskStatusFilter, setSelectedTaskStatusFilter] = useState("")
  const [leadViewMode, setLeadViewMode] = useState("normal")
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false)
  const advancedFiltersRef = useRef(null)
  const [currentPage, setCurrentPage] = useState(1)

  const nav = [
    { label: "Lead", path: "" },
    { label: "Own Lead", path: "" }
  ]
  const navigate = useNavigate()
  const Breadcrumblist = location?.state?.breadcrumb
    ? location?.state?.breadcrumb
    : nav

  useEffect(() => {
    if (!isAdvancedFiltersOpen) return

    const closeAdvancedFilters = (event) => {
      if (!advancedFiltersRef.current?.contains(event.target)) {
        setIsAdvancedFiltersOpen(false)
      }
    }
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsAdvancedFiltersOpen(false)
    }

    document.addEventListener("mousedown", closeAdvancedFilters)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("mousedown", closeAdvancedFilters)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [isAdvancedFiltersOpen])

  const useOwnedLead = ({
    loggedUser,
    selecteduserBranch,
    dates,
    location,
    ownLead,
    selectedProductFilter,
    selectedCategoryFilter,
    leadStatusFilter,
    completedDateBasis,
    leadGrouping,
    selectedTaskFilter,
    selectedTaskStatusFilter,
    debouncedLeadSearch,
    currentPage
  }) => {
    const [productModel = "", productId = ""] = selectedProductFilter.split(":")
    const requiresDateRange =
      leadStatusFilter !== "live" || leadGrouping === "followupClosedBy"

    return useQuery({
      queryKey: [
        "ownedlead",
        loggedUser?._id,
        selecteduserBranch,
        requiresDateRange ? dates?.startDate : "",
        requiresDateRange ? dates?.endDate : "",
        ownLead,
        location?.state?.role,
        location?.state?.newLeadOnly,
        location?.state?.salesFunnelStage,
        productId,
        productModel,
        selectedCategoryFilter,
        leadStatusFilter,
        completedDateBasis,
        leadGrouping,
        selectedTaskFilter,
        selectedTaskStatusFilter,
        debouncedLeadSearch,
        currentPage
      ],
      queryFn: async () => {
        const res = await api.get(`/lead/ownregisteredLead`, {
          params: {
            userId: loggedUser._id,
            role: location?.state?.role
              ? location?.state?.role
              : loggedUser.role,
            selectedBranch: selecteduserBranch,
            ownlead: location?.state?.role ? false : ownLead,
            ...(requiresDateRange
              ? {
                  startDate: dates.startDate,
                  endDate: dates.endDate
                }
              : {}),
            newLeadOnly: location?.state?.newLeadOnly === true,
            salesFunnelStage: location?.state?.salesFunnelStage || "",
            productId,
            productModel,
            categoryId: selectedCategoryFilter,
            status: leadStatusFilter,
            ...(leadStatusFilter === "completed" ? { completedDateBasis } : {}),
            followupClosedOnly: leadGrouping === "followupClosedBy",
            taskId: selectedTaskFilter,
            taskStatus: selectedTaskStatusFilter,
            search: debouncedLeadSearch.trim(),
            page: currentPage,
            limit: 50
          }
        })
        return res.data
      },
      enabled:
        !!loggedUser &&
        !!selecteduserBranch &&
        (!requiresDateRange || (!!dates?.startDate && !!dates?.endDate)),
      staleTime: 1000 * 60 * 5,
      placeholderData: keepPreviousData
    })
  }
  const { data: ownedLeadResponse, isLoading: loading, isFetching } = useOwnedLead({
    loggedUser,
    selecteduserBranch,
    dates,
    location,
    ownLead,
    selectedProductFilter,
    selectedCategoryFilter,
    leadStatusFilter,
    completedDateBasis,
    leadGrouping,
    selectedTaskFilter,
    selectedTaskStatusFilter,
    debouncedLeadSearch,
    currentPage
  })
  const ownedlead = ownedLeadResponse?.data || []
  const pagination = ownedLeadResponse?.pagination
  const reportSummary = ownedLeadResponse?.summary
  const { data: branchProduct = [], loading: branchProductLoading } = UseFetch(
    selecteduserBranch &&
      `/product/getallbranchProduct?branch=${selecteduserBranch}`
  )
  const showTableSkeleton = loading || isFetching || branchProductLoading
  const { data: userDirectory } = UseFetch("/auth/getallUsers?isVerified=true")
  const { data: taskDirectory } = UseFetch("/lead/getallTask")
  const productFilterOptions = useMemo(() => {
    const uniqueProducts = new Map()

    ;(Array.isArray(branchProduct) ? branchProduct : []).forEach((item) => {
      const productId = String(item?._id || "")
      if (!productId) return

      const productModel = item?.serviceName ? "Service" : "Product"
      const label = item?.shortName || item?.productName || item?.serviceName
      if (!label) return

      uniqueProducts.set(`${productModel}:${productId}`, { label, productModel, productId })
    })

    return [...uniqueProducts.values()].sort((left, right) =>
      left.label.localeCompare(right.label)
    )
  }, [branchProduct])

  const categoryFilterOptions = useMemo(() => {
    const categories = new Map()
    const branchId = String(selecteduserBranch || "")

    ;(Array.isArray(branchProduct) ? branchProduct : []).forEach((product) => {
      ;(product?.selected || []).forEach((selection) => {
        const selectionBranchId = String(selection?.branch_id?._id || selection?.branch_id || "")
        const categoryId = String(selection?.category_id?._id || selection?.category_id || "")
        if (!categoryId || (branchId && selectionBranchId !== branchId)) return

        categories.set(categoryId, selection?.categoryName || "Unnamed category")
      })
    })

    return [...categories.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((left, right) => left.label.localeCompare(right.label))
  }, [branchProduct, selecteduserBranch])
  const userFilterOptions = useMemo(() => {
    const users = userDirectory?.allusers || userDirectory?.data?.allusers || []
    return users
      .filter((user) => user?._id && user?.name)
      .map((user) => ({ value: user._id, label: user.name }))
      .sort((left, right) => left.label.localeCompare(right.label))
  }, [userDirectory])
  const taskFilterOptions = useMemo(() => {
    const tasks = Array.isArray(taskDirectory)
      ? taskDirectory
      : taskDirectory?.data || []

    return tasks
      .filter((task) => task?._id && task?.taskName)
      .map((task) => ({ value: task._id, label: task.taskName }))
      .sort((left, right) => left.label.localeCompare(right.label))
  }, [taskDirectory])
  useEffect(() => {
    setLoggedUser(getLocalStorageItem("user"))
    if (!location?.state) setownLead(true)
  }, [location?.state])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedLeadSearch(leadSearch), 300)
    return () => clearTimeout(timer)
  }, [leadSearch])

  useEffect(() => {
    setCurrentPage(1)
  }, [
    selecteduserBranch,
    dates.startDate,
    dates.endDate,
    ownLead,
    selectedProductFilter,
    selectedCategoryFilter,
    leadStatusFilter,
    completedDateBasis,
    leadGrouping,
    selectedTaskFilter,
    selectedTaskStatusFilter,
    leadSearch
  ])

  useEffect(() => {
    if (ownedlead && ownedlead.length > 0) {
      const groupedLeads = {}
      ownedlead.forEach((lead) => {
        const activities = [...(lead?.activityLog || [])].reverse()
        const followupClosing = activities
          .find((activity) => activity?.followupClosed === true)
        const taskMatches = leadGrouping === "taskBy" ? activities.filter((activity) => {
          const taskById = String(activity?.taskBy?._id || activity?.taskBy || "")
          const taskId = String(activity?.taskId?._id || activity?.taskId || "")
          if (selectedTaskFilter && taskById !== selectedTaskFilter && taskId !== selectedTaskFilter) return false
          if (!taskById && !taskId) return false
          const completed = activity?.taskClosed === true || activity?.taskStatus === "Completed" || Boolean(activity?.taskCompletedAt)
          if (selectedTaskStatusFilter === "completed" && !completed) return false
          if (selectedTaskStatusFilter === "pending" && completed) return false
          return true
        }) : []
        const matchingTask = taskMatches.find((activity) => activity?.taskallocatedTo || activity?.allocationDate) || taskMatches[0]
        const assignedStaff = matchingTask?.taskallocatedTo
        const groupName =
          leadGrouping === "followupClosedBy"
            ? followupClosing?.submittedUser?.name || "Not follow-up closed"
            : leadGrouping === "taskBy"
              ? assignedStaff?.name || "Unassigned"
              : lead?.leadBy?.name || "Unknown"

        const groupKey = leadGrouping === "taskBy" ? String(assignedStaff?._id || "unassigned") : groupName
        if (!groupedLeads[groupKey]) groupedLeads[groupKey] = { staffName: groupName, leads: [] }
        groupedLeads[groupKey].leads.push(lead)
      })
      setTableData(Object.values(groupedLeads))
    } else {
      setTableData([])
    }
  }, [ownedlead, leadGrouping, selectedTaskFilter, selectedTaskStatusFilter])

  const handleHistory = (item) => {
    setHistoryList(item.activityLog)
    setselectedLeadId(item.leadId)
    sethistoryModal(true)
  }
  const LeadRow = ({ item }) => {
    const open = openRow === item._id
    const lastLog = item.activityLog?.[item.activityLog.length - 1]

    const followupDate = lastLog?.nextFollowUpDate
      ? new Date(lastLog.nextFollowUpDate)
          .toLocaleDateString("en-GB")
          .split("/")
          .join("-")
      : "-"
    const productNames = (item?.leadFor || [])
      .map(
        (product) =>
          product?.productorServiceName ||
          product?.productorServiceId?.shortName ||
          product?.productorServiceId?.productName ||
          product?.productorServiceId?.serviceName
      )
      .filter(Boolean)
      .join(", ") || "-"
    const isAllocatedToeditable = Array.isArray(item.activityLog)
      ? item.activityLog.some(
          (it) =>
            it?.taskallocatedTo?._id === loggedUser?._id &&
            it?.taskClosed === false
        )
      : false
    const isManager = loggedUser?.role === "Manager" ? true : false
    const collectionAmount = (Array.isArray(item?.paymentHistory) ? item.paymentHistory : [])
      .reduce((total, payment) => total + (Number(payment?.receivedAmount) || 0), 0)
    return (
      <>
        {/* MAIN ROW */}
        <tr
          onClick={() =>
            setOpenRow((prev) => (prev === item._id ? null : item._id))
          }
          className={`relative z-0 cursor-pointer border transition-colors hover:z-20 ${
            item?.leadLost
              ? "border-red-300 bg-red-100 hover:bg-red-200 [&>td]:border-red-200 [&>td]:bg-red-100 [&>td:first-child]:border-l-4 [&>td:first-child]:border-l-red-600"
              : item?.leadConfirmed
              ? "border-emerald-400 bg-emerald-100 hover:bg-emerald-200 [&>td]:border-emerald-300 [&>td]:bg-emerald-100 [&>td:first-child]:border-l-4 [&>td:first-child]:border-l-emerald-600"
              : "border-gray-200 bg-white hover:bg-blue-50"
          }`}
        >
          <td className="pl-2 pr-1 py-2 w-5 border border-gray-200">
            {open ? (
              <ChevronDown className="w-3.5 h-3.5 text-blue-500" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            )}
          </td>

          <td className="relative border border-gray-200 px-3 py-2 text-xs uppercase whitespace-nowrap">
            <CustomerNameTooltip
              value={item.customerName?.customerName || item.customerName}
            />
          </td>

          <td className="relative border border-gray-200 px-3 py-2 text-xs whitespace-normal break-words [overflow-wrap:anywhere]">
            {item?.customerName?.mobile}
          </td>

          <td className="relative border border-gray-200 px-3 py-2 text-xs whitespace-nowrap">
            {leadViewMode === "product" ? (
              <TextTooltip value={productNames} className="font-medium text-slate-700" />
            ) : (
              <TextTooltip value={lastLog?.remarks} className="font-medium text-red-500" />
            )}
          </td>

          <td className="border border-gray-200 px-2 py-2 text-center text-xs whitespace-nowrap">
            {followupDate}
          </td>

          <td
            className="px-2 py-2 border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => handleHistory(item)}
              className="bg-indigo-600 text-white px-2 py-1 rounded flex justify-center w-full"
            >
              <BellRing className="w-3.5 h-3.5" />
            </button>
          </td>

          <td
            className="px-2 py-2 border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                const breadcrumb = [
                  { label: "Lead", path: "", state: "" },
                  {
                    label: "Own Lead",
                    path:
                      loggedUser?.role === "Admin"
                        ? "/admin/transaction/lead/ownedLeadlist"
                        : "/staff/transaction/lead/ownedLeadlist",
                    state: { ownLead, selecteduserBranch }
                  },
                  { label: "New Lead", path: "" }
                ]

                const hasOpenTaskForLoggedUser = item?.activityLog?.some(
                  (log) =>
                    log?.followupClosed === false &&
                    log?.taskallocatedTo?._id === loggedUser?._id
                )
                const hasFollowupTaskForLoggedUser = item?.activityLog?.some(
                  (log) =>
                    log?.followupClosed === false &&
                    log?.taskallocatedTo?._id === loggedUser?._id &&
                    log?.taskTo === "followup"
                )
                // const isReadOnly = item?.leadConfirmed
                //   ? true
                //   : item?.leadLost
                //     ? true
                //     : item?.reallocatedTo
                //       ? loggedUser?.role === "Admin" ||
                //         loggedUser?.role === "Manager"
                //         ? false
                //         : !hasOpenTaskForLoggedUser // if hasOpenTaskForLoggedUser === true → readonly false
                //       : hasFollowupTaskForLoggedUser
                //         ? false // non-reallocated + followup assigned to user → readonly false
                //         : item?.leadBy?._id !== loggedUser?._id
// const isReadOnly = item?.leadConfirmed
//   ? true
//   : item?.leadLost
//     ? true
//     : item?.reallocatedTo
//       ? loggedUser?.role === "Admin" || loggedUser?.role === "Manager"
//         ? false
//         : !hasOpenTaskForLoggedUser
//       : !hasFollowupTaskForLoggedUser;



const isLeadOwner =
  item?.leadBy?._id?.toString() === loggedUser?._id?.toString();

const isReadOnly = item?.leadConfirmed || item?.leadLost
  ? true
  : item?.reallocatedTo
    ? loggedUser?.role === "Admin" || loggedUser?.role === "Manager"
      ? false
      : !hasOpenTaskForLoggedUser
    : hasFollowupTaskForLoggedUser
      ? false
      : !isLeadOwner;

                loggedUser.role === "Admin"
                  ? navigate("/admin/transaction/lead/leadEdit", {
                      state: {
                        leadId: item._id,
                        breadcrumb,
                        isReadOnly,
                        from: "Ownleadlist"
                      }
                    })
                  : navigate("/staff/transaction/lead/leadEdit", {
                      state: {
                        leadId: item._id,
                        breadcrumb,
                        isReadOnly,
                        from: "Ownleadlist"
                      }
                    })
              }}
              className="bg-blue-600 text-white px-2 py-1 rounded flex justify-center w-full"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </td>

          <td className="px-2 py-2 text-right border border-gray-200 whitespace-nowrap text-xs">
            <span className="inline-flex items-center gap-0.5">
              <IndianRupee className="w-3 h-3" />
              {collectionAmount.toLocaleString("en-IN")}
            </span>
          </td>
          <td className="px-3 py-2 text-right border border-gray-200 whitespace-nowrap text-xs">
            <span className="inline-flex items-center gap-0.5">
              <IndianRupee className="w-3 h-3" />
              {item.netAmount?.toLocaleString("en-IN")}
            </span>
          </td>
        </tr>

        {/* SECONDARY ROWS */}
        {open && (
          <>
            <tr className="border border-gray-200 bg-blue-50 text-[10px] font-semibold whitespace-nowrap">
              <td className="border border-gray-200 px-1 py-1" />
              <td className="border border-gray-200 px-1 py-1">Lead By</td>
              <td className="border border-gray-200 px-1 py-1">Assigned To</td>
              <td className="border border-gray-200 px-1 py-1">Assigned By</td>
              <td className="border border-gray-200 px-1 py-1 text-center">No.of Calls</td>
              <td className="border border-gray-200 px-1 py-1">Lead Date</td>
              <td className="border border-gray-200 px-1 py-1">Lead ID</td>
              <td colSpan={2} className="border border-gray-200 px-1 py-1 whitespace-nowrap">
                {leadViewMode === "product" ? "Last Remark" : "Product Name"}
              </td>
            </tr>

            <tr className="relative z-10 border border-gray-200 bg-slate-50 text-xs text-gray-600 whitespace-nowrap hover:z-30">
              <td className="border border-gray-200 px-3 py-1" />
              <td className="border border-gray-200 px-2 py-1">
                <TextTooltip value={item?.leadBy?.name} />
              </td>
              <td className="border border-gray-200 px-2 py-1">
                <TextTooltip value={item?.taskallocatedTo?.name} />
              </td>
              <td className="border border-gray-200 px-2 py-1">
                <TextTooltip value={item?.taskallocatedBy?.name} />
              </td>
              <td className="border border-gray-200 px-3 py-1 text-center">
                {item?.activityLog?.filter(
                  (log) =>
                    log?.taskBy?.taskName?.toLowerCase() === "followup" &&
                    log?.nextFollowUpDate
                ).length || 0}
              </td>
              <td className="border border-gray-200 px-1 py-1 whitespace-normal break-words text-[11px] tabular-nums">
                {item.leadDate?.toString().split("T")[0] || "-"}
              </td>
              <td className="border border-gray-200 px-2 py-1">
                <TextTooltip value={item?.leadId} />
              </td>
              <td colSpan={2} className="relative border border-gray-200 px-2 py-1 text-left">
                {leadViewMode === "product" ? (
                  <TextTooltip value={lastLog?.remarks} className="font-medium text-red-500" align="right" />
                ) : (
                  <TextTooltip value={productNames} className="font-medium text-blue-600" align="right" />
                )}
              </td>
            </tr>
          </>
        )}
      </>
    )
  }
  const getNetAmountTotal = (leads = []) =>
    leads.reduce((total, lead) => {
      const amount = Number(lead?.netAmount)
      return total + (Number.isFinite(amount) ? amount : 0)
    }, 0)

  const normalizedLeadSearch = leadSearch.trim().toLowerCase()
  const visibleTableData = normalizedLeadSearch
    ? tableData
        .map((group) => ({
          ...group,
          leads: (group?.leads || []).filter((lead) => {
            const customerName =
              lead?.customerName?.customerName || lead?.customerName || ""
            const productNames = (lead?.leadFor || []).map((product) =>
              [
                product?.productorServiceName,
                product?.productorServiceId?.shortName,
                product?.productorServiceId?.productName,
                product?.productorServiceId?.serviceName,
                product?.productName
              ]
                .filter(Boolean)
                .join(" ")
            )

            return [lead?.leadId, lead?.mobile, customerName, ...productNames].some((value) =>
              String(value).toLowerCase().includes(normalizedLeadSearch)
            )
          })
        }))
        .filter((group) => group.leads.length > 0)
    : tableData

  const totalNetAmount = visibleTableData.reduce(
    (total, group) => total + getNetAmountTotal(group?.leads),
    0
  )
  const totalLeadCount = visibleTableData.reduce(
    (total, group) => total + (Array.isArray(group?.leads) ? group.leads.length : 0),
    0
  )

  const renderTable = (groups) => (
    <table className="w-full min-w-[900px] table-fixed border-collapse border border-gray-200 text-sm">
      <colgroup>
        <col className="w-[3%]" />
        <col className="w-[18%]" />
        <col className="w-[10%]" />
        <col className="w-[17%]" />
        <col className="w-[10%]" />
        <col className="w-[7%]" />
        <col className="w-[6%]" />
        <col className="w-[13%]" />
        <col className="w-[16%]" />
      </colgroup>
      <thead className="bg-blue-600 text-white text-xs sticky top-0 z-10">
        <tr>
          <th className="border border-blue-500" />
          <th className="border border-blue-500 px-3 py-2 text-left whitespace-nowrap">Name</th>
          <th className="border border-blue-500 px-2 py-2 text-left whitespace-nowrap">Mobile</th>
          <th className="border border-blue-500 px-3 py-2 text-left whitespace-nowrap">
            {leadViewMode === "product" ? "Product Name" : "Last Remark"}
          </th>
          <th className="border border-blue-500 px-2 py-2 text-center whitespace-nowrap">
            Follow-Up Date
          </th>
          <th className="border border-blue-500 px-2 py-2 text-center whitespace-nowrap">
            Event
          </th>
          <th className="border border-blue-500 px-2 py-2 text-center whitespace-nowrap">View</th>
          <th className="border border-blue-500 px-2 py-2 text-right whitespace-nowrap">Collection Amt.</th>
          <th className="border border-blue-500 px-3 py-2 text-right whitespace-nowrap">
            Net Amount
          </th>
        </tr>
      </thead>
      <tbody>
        {groups.flatMap(({ staffName, leads }, groupIndex) => {
          const rows = []
          const staffNetAmount = getNetAmountTotal(leads)

          if (staffName) {
            rows.push(
              <tr key={`staff-${staffName}-${groupIndex}`} className="bg-slate-100">
                <td
                  colSpan={9}
                  className="border border-slate-200 px-3 py-2 text-left text-xs font-semibold text-slate-700"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span>
                      {staffName}
                      <span className="ml-1 font-normal text-slate-500">
                        ({leads?.length || 0} Leads)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                      Net Amount
                      <IndianRupee className="h-3 w-3" />
                      {staffNetAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </td>
              </tr>
            )
          }

          rows.push(
            ...(Array.isArray(leads)
              ? leads.map((item) => <LeadRow key={item._id} item={item} />)
              : [])
          )

          return rows
        })}
      </tbody>
    </table>
  )

  const renderSummaryTable = (groups) => (
    <table className="w-full border-collapse border border-gray-200 text-sm">
      <thead className="sticky top-0 z-10 bg-blue-600 text-xs text-white">
        <tr>
          <th className="border border-blue-500 px-4 py-2 text-left">Staff</th>
          <th className="border border-blue-500 px-4 py-2 text-right">Net Amount</th>
        </tr>
      </thead>
      <tbody>
        {groups.map(({ staffName, leads }, index) => (
          <tr key={`${staffName || "unknown"}-${index}`} className="border-b border-slate-200 bg-white hover:bg-slate-50">
            <td className="px-4 py-3 text-xs font-semibold text-slate-700">
              {staffName || "Unknown"}
              <span className="ml-1 font-normal text-slate-500">({leads?.length || 0} Leads)</span>
            </td>
            <td className="px-4 py-3 text-right">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                Net Amount <IndianRupee className="h-3 w-3" />
                {getNetAmountTotal(leads).toLocaleString("en-IN")}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  const hasLeads =
    Array.isArray(visibleTableData) &&
    visibleTableData.some(
      (group) => Array.isArray(group.leads) && group.leads.length > 0
    )
  return (
    <div className="h-full overflow-hidden bg-[#ADD8E6]">
      <div className="flex h-full overflow-hidden lg:flex-row">
        {/* {selecteduserBranch && (
          <StaticSidebar
            handleMoreClick={handleMoreClick}
            selectedCompanyBranch={selecteduserBranch}
            parenttargetData={settargetData}
            parentperiodmode={periodMode}
            parentyear={selectedYear}
            setselectedPeriod={setselectedPeriod}
          />
        )} */}

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* <header className="flex items-center justify-between ">
            {loggedUser?.role?.toLowerCase() === "admin" ? (
              <AdminHeader hide={true} />
            ) : (
              <StaffHeader hide={true} />
            )}

            <div className="flex h-full items-center gap-1.5 pr-3">
              <button className="rounded-full bg-slate-100 p-1.5 transition">
                <Mail size={15} strokeWidth={2.2} />
              </button>

              <div className="relative">
                <button className="rounded-full bg-slate-100 p-1.5 transition">
                  <MessageSquareText size={15} strokeWidth={2.2} />
                </button>
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500" />
              </div>

              <button className="rounded-full bg-slate-100 p-1.5 transition">
                <Settings size={15} strokeWidth={2.2} />
              </button>

              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowUserMenu((prev) => !prev)
                  }}
                  className="rounded-full bg-slate-100 p-1.5 transition"
                >
                  <User size={15} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </header> */}

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Breadcrumb items={Breadcrumblist} />
            <div className="relative z-40 m-2 shrink-0 rounded-lg border border-slate-200 bg-white/70 px-3 py-2 shadow-sm md:m-3">
              <div className="relative z-50">
                <div className="grid w-full grid-cols-1 items-center gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,1.5fr)_repeat(4,minmax(8rem,1fr))_auto]">
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Search</span>
                    <div className="relative w-full">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={leadSearch}
                        onChange={(event) => setLeadSearch(event.target.value)}
                        placeholder="Customer or product"
                        className="h-8 w-full rounded-md border border-slate-200 bg-white py-1 pl-8 pr-8 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      {leadSearch && (
                        <button
                          type="button"
                          onClick={() => setLeadSearch("")}
                          aria-label="Clear lead search"
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Product</span>
                    <CustomSelect
                      value={selectedProductFilter}
                      onChange={setSelectedProductFilter}
                      placeholder="All products"
                      className="w-full"
                      options={[
                        { value: "", label: "All products" },
                        ...productFilterOptions.map((product) => ({
                          value: `${product.productModel}:${product.productId}`,
                          label: product.label
                        }))
                      ]}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Category</span>
                    <CustomSelect
                      value={selectedCategoryFilter}
                      onChange={setSelectedCategoryFilter}
                      placeholder="All categories"
                      className="w-full"
                      options={[
                        { value: "", label: "All categories" },
                        ...categoryFilterOptions
                      ]}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Lead status</span>
                    <CustomSelect
                      value={leadStatusFilter}
                      onChange={(value) => {
                        setLeadStatusFilter(value)
                        if (value === "completed") {
                          setLeadGrouping("leadBy")
                          setCompletedDateBasis("leadClosedDate")
                          setSelectedTaskFilter("")
                          setSelectedTaskStatusFilter("")
                        }
                        if (value !== "live" && leadGrouping === "taskBy") setLeadGrouping("leadBy")
                        if (value === "lost") {
                          setLeadGrouping("leadBy")
                          setSelectedTaskFilter("")
                          setSelectedTaskStatusFilter("")
                        }
                      }}
                      className="w-full"
                      options={[
                        { value: "all", label: "All leads" },
                        { value: "live", label: "Live leads" },
                        { value: "lost", label: "Lost leads" },
                        { value: "completed", label: "Completed leads" }
                      ]}
                    />
                  </div>
                  <div ref={advancedFiltersRef} className="relative space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">More filters</span>
                    <button
                      type="button"
                      onClick={() => setIsAdvancedFiltersOpen((open) => !open)}
                      aria-expanded={isAdvancedFiltersOpen}
                      className={`inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition ${
                        isAdvancedFiltersOpen
                          ? "border-blue-300 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters
                      <ChevronDown className={`h-3.5 w-3.5 transition ${isAdvancedFiltersOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isAdvancedFiltersOpen && (
                      <div className="absolute right-0 top-[calc(100%+8px)] z-[60] w-[min(22rem,calc(100vw-3rem))] rounded-xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/20">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                            </span>
                            <div>
                              <p className="text-xs font-bold text-slate-800">Filters</p>
                              <p className="text-[10px] text-slate-500">Refine lead results</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setLeadGrouping("leadBy")
                              setCompletedDateBasis("leadClosedDate")
                              setSelectedTaskFilter("")
                              setSelectedTaskStatusFilter("")
                            }}
                            className="text-[10px] font-bold text-blue-600 hover:text-blue-800"
                          >
                            Clear all
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5">
                          {(leadStatusFilter !== "live" || leadGrouping === "followupClosedBy") && (
                            <div className="w-full space-y-1">
                              <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Date Range Filter</span>
                              <MyDatePicker
                                setDates={setDates}
                                dates={dates}
                                compact
                                fullWidth
                                inlineOnMobile
                                hideLabels={false}
                                paymentHistoryStyle
                              />
                            </div>
                          )}
                          {leadGrouping !== "taskBy" && <label className="space-y-1">
                            <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Filter by</span>
                            <CustomSelect
                              value={leadGrouping}
                              onChange={setLeadGrouping}
                              className="w-full"
                              options={
                                leadStatusFilter === "lost"
                                  ? [{ value: "leadBy", label: "Lead By" }]
                                  : [
                                      { value: "leadBy", label: "Lead By" },
                                      { value: "followupClosedBy", label: "F. Closed By" }
                                    ]
                              }
                            />
                          </label>}
                          {leadStatusFilter === "completed" && <label className="space-y-1">
                            <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Date by</span>
                            <CustomSelect value={completedDateBasis} onChange={setCompletedDateBasis} className="w-full" options={[
                              { value: "leadClosedDate", label: "Lead Closed Date" },
                              { value: "collectionVerifiedDate", label: "Collection Verified Date" }
                            ]} />
                          </label>}
                          {leadStatusFilter === "live" && <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                            <span className={`text-xs font-semibold ${leadGrouping === "taskBy" ? "text-emerald-700" : "text-slate-600"}`}>Task By</span>
                            <button type="button" role="switch" aria-label="Group live leads by assigned staff" aria-checked={leadGrouping === "taskBy"} onClick={() => setLeadGrouping((current) => current === "taskBy" ? "leadBy" : "taskBy")} className={`relative h-5 w-9 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-200 ${leadGrouping === "taskBy" ? "bg-emerald-500" : "bg-slate-300"}`}>
                              <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${leadGrouping === "taskBy" ? "translate-x-4" : "translate-x-0"}`} />
                            </button>
                          </div>}
                          {!["lost", "completed"].includes(leadStatusFilter) && <label className="space-y-1">
                            <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Task</span>
                            <CustomSelect
                              value={selectedTaskFilter}
                              fitViewport
                              onChange={(value) => {
                                setSelectedTaskFilter(value)
                                if (!value) setSelectedTaskStatusFilter("")
                              }}
                              placeholder="All tasks"
                              className="w-full"
                              options={[{ value: "", label: "All tasks" }, ...taskFilterOptions]}
                            />
                          </label>}
                          {!["lost", "completed"].includes(leadStatusFilter) && selectedTaskFilter && (
                            <label className="space-y-1">
                              <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Task status</span>
                              <CustomSelect
                                value={selectedTaskStatusFilter}
                                fitViewport
                                onChange={setSelectedTaskStatusFilter}
                                placeholder="All tasks"
                                className="w-full"
                                options={[
                                  { value: "", label: "All tasks" },
                                  { value: "pending", label: "Pending" },
                                  { value: "completed", label: "Completed" }
                                ]}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-500">Action</span>
                    <button
                      onClick={() =>
                        loggedUser?.role === "Admin"
                          ? navigate("/admin/transaction/lead")
                          : navigate("/staff/transaction/lead")
                      }
                      className="inline-flex h-8 w-full items-center justify-center rounded-md bg-slate-900 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-700"
                    >
                      New Lead
                    </button>
                  </div>
                </div>

              </div>
            </div>

            <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-white shadow-xl md:mx-3">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2">
                {loggedUser?.role !== "Staff" ? (
                  <div className="inline-flex h-6 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 shadow-sm">
                    <span
                      className={`min-w-[4rem] text-[11px] font-semibold transition-colors ${
                        ownLead ? "text-emerald-700" : "text-slate-700"
                      }`}
                    >
                      {ownLead ? "Own Leads" : "All Leads"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ownLead}
                      aria-label={ownLead ? "Show all leads" : "Show own leads"}
                      onClick={() => {
                        setTableData([])
                        setownLead((prev) => {
                          const nextOwnLead = !prev
                          if (nextOwnLead) setLeadViewMode("normal")
                          return nextOwnLead
                        })
                      }}
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 ${
                        ownLead ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-300 ${
                          ownLead ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ) : (
                  <span />
                )}
                  {!ownLead && [
                    { mode: "summary", label: "Summary Wise" },
                    { mode: "product", label: "Product Wise" }
                  ].map(({ mode, label }) => {
                    const isActive = leadViewMode === mode
                    return (
                      <div key={mode} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 shadow-sm">
                        <span className={`text-[11px] font-semibold ${isActive ? "text-emerald-700" : "text-slate-600"}`}>{label}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={label}
                          onClick={() => setLeadViewMode((current) => current === mode ? "normal" : mode)}
                          className={`relative h-5 w-9 shrink-0 overflow-hidden rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-200 ${isActive ? "bg-emerald-500" : "bg-slate-300"}`}
                        >
                          <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${isActive ? "translate-x-4" : "translate-x-0"}`} />
                        </button>
                      </div>
                    )
                  })}
                </div>

                {hasLeads && (
                  <div className="flex items-center gap-1">
                    <div className="inline-flex items-center gap-1 rounded-md border border-blue-100 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 shadow-sm">
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-blue-100 text-blue-700">
                        <Users className="h-2.5 w-2.5" />
                      </span>
                      <span>Total Leads</span>
                      <span className="rounded bg-white px-1.5 py-0 text-[11px] font-bold text-blue-700 shadow-sm">
                        {(reportSummary?.totalLeads ?? totalLeadCount).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                      <span>Total Net Amount</span>
                      <span className="flex items-center gap-0.5 rounded bg-white/15 px-1.5 py-0 text-[11px]">
                        <IndianRupee className="h-2.5 w-2.5" />
                        {Number(reportSummary?.totalNetAmount ?? totalNetAmount).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {showTableSkeleton ? (
                <div className="p-4">
                  <SkeletonTable rows={5} columns={8} />
                </div>
              ) : !hasLeads ? (
                <div className="p-4">
                  <NodataAvailable
                    title="No Lead Available"
                    message="There are no leads to display for the selected filters."
                  />
                </div>
              ) : (
                <>
                  <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
                    {leadViewMode === "summary"
                      ? renderSummaryTable(visibleTableData)
                      : renderTable(visibleTableData)}
                  </div>
                  {(pagination?.hasPreviousPage || pagination?.hasNextPage) && (
                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 px-4 py-2 text-xs text-slate-600">
                      <span>
                        Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalRecords} leads
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                          disabled={!pagination.hasPreviousPage || isFetching}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentPage((page) => page + 1)}
                          disabled={!pagination.hasNextPage || isFetching}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {showhistoryModal && historyList.length > 0 && (
          <LeadhistoryModal
            selectedLeadId={selectedLeadId}
            historyList={historyList}
            handlecloseModal={() => sethistoryModal(false)}
          />
        )}

      </div>
    </div>
  )
}
