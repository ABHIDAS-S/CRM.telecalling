

import React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import api from "../api/api"
import ReportBugButton from "../components/developer/ReportBugButton"
import { useUnsavedChanges } from "../context/UnsavedChangesContext"
import {
  FiMenu,
  FiX,
  FiChevronDown,
  FiChevronRight,
  FiLogOut,
  FiRepeat,
  FiBox,
  FiClock,
  FiFilter,
  FiPhoneCall,
  FiCalendar,
  FiCheckSquare,
  FiSearch,
  FiClipboard,
  FiActivity,
  FiUserCheck,
  FiUserX,
  FiDollarSign
} from "react-icons/fi"
import {
  MessageSquareText,
  Bell,
  Settings,
  User,
  ChevronDown
} from "lucide-react"
import { FaUserCircle } from "react-icons/fa"

export default function AdminHeader({
  hide = false,
  sidebarHasProfile = true,
  onNotificationClick,
  onpasswordClick,
  notificationCount = 0,
  messageCount = 0
}) {
  const [user, setUser] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(null)
  const [mobileChildMenu, setMobileChildMenu] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const { requestNavigation } = useUnsavedChanges()
  const userMenuRef = useRef(null)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        setUser(null)
      }
    }
  }, [])

  useEffect(() => {
    if (!showUserMenu) return

    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }

    const handleEscape = (e) => {
      if (e.key === "Escape") setShowUserMenu(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [showUserMenu])

  const handleSafeNavigate = (path, options = {}) => {
    requestNavigation(() => {
      setMobileOpen(false)
      setMobileMenu(null)
      setMobileChildMenu(null)
      setShowUserMenu(false)
      navigate(path, options)
    })
  }

  const defaultDashboardPath = (() => {
    switch (user?.department?.code) {
      case "DEPARTMENT3":
        return "/admin/reports/markettingdashboard"
      case "DEPARTMENT4":
        return "/admin/support&department"
      case "DEPARTMENT5":
        return "/admin/reports/researchandDevelopment"
      case "DEPARTMENT1":
      case "DEPARTMENT2":
      default:
        return "/admin/dashBoard"
    }
  })()

  const dashboardLinks = [
    { to: "/admin/dashBoard", label: "Primary Dashboard" },
    { to: "/admin/reports/markettingdashboard", label: "Marketing Dashboard" },
    {
      to: "/admin/reports/researchandDevelopment",
      label: "Research & Development Dashboard"
    },
    { to: "/admin/support&department", label: "Support Department" }
  ]
  const additionalDashboardLinks = dashboardLinks.slice(1)

  const logout = async () => {
    try {
      const res = await api.post("/auth/logout")
      if (
        res.status === 200 &&
        res.data?.message === "Logged out successfully"
      ) {
        localStorage.removeItem("authToken")
        localStorage.removeItem("user")
        localStorage.removeItem("timer")
        localStorage.removeItem("wish")
        toast.success("Logout successfully")
        navigate("/")
      } else {
        toast.error("Logout failed on server")
      }
    } catch (err) {
      console.error("Logout API failed:", err)
      toast.error("Logout failed, please try again")
    }
  }

  const masters = useMemo(
    () => [
      { to: "/admin/masters/company", label: "Company" },
      { to: "/admin/masters/branch", label: "Branch" },
      { label: "Product & Service", hasChildren: true },
      { to: "/admin/masters/partners", label: "Partner Type" },
      { to: "/admin/masters/department", label: "Department" },
      { to: "/admin/masters/customer", label: "Customer" },
      { label: "Employee", hasChildren: true },
      { to: "/admin/masters/leavemaster", label: "Leave Master" }
    ],
    []
  )

  const productAndServices = useMemo(
    () => [
      { to: "/admin/masters/product", label: "Product" },
      { to: "/admin/masters/servicesRegistration", label: "Services" },
      { to: "/admin/masters/inventory/brandRegistration", label: "Brand" },
      {
        to: "/admin/masters/inventory/categoryRegistration",
        label: "Category"
      },
      { to: "/admin/masters/inventory/hsnlist", label: "HSN" },
      { to: "/admin/masters/callnotes", label: "Call Notes" },
      { to: "/admin/masters/taskRegistration", label: "Task Level" }
    ],
    []
  )

  const employeeMenu = useMemo(
    () => [
      { to: "/admin/masters/users-&-passwords", label: "Users & Passwords" },
      { to: "/admin/masters/menuRights", label: "Menu Rights" },
      { to: "/admin/masters/target", label: "Target" },
      { to: "/admin/masters/voucherMaster", label: "Voucher Master" }
    ],
    []
  )

  const transactions = useMemo(
    () => [
      {
        to: "/admin/transaction/call-registration",
        label: "Call Registration"
      },
      {
        to: "/admin/transaction/leave-application",
        label: "Leave Application"
      },
      { to: "/admin/transaction/lead", label: "New Lead" },
      {
        to: "/admin/transaction/lead/collectionUpdate",
        label: "Collection Update"
      }
    ],
    []
  )

  const tasks = useMemo(
    () => [
      {
        to: "/admin/transaction/lead/leadReallocation",
        label: "Task Allocation"
      },
      {
        to: "/admin/transaction/lead/leadAllocation",
        label: "Follow-Up Allocation"
      },
      { to: "/admin/transaction/lead/leadTask", label: "Task Pending" },
      {
        to: "/admin/tasks/leaveApproval-pending",
        label: "Leave Approval Pending"
      },
      {
        to: "/admin/tasks/excelconverter",
        label: "Customer Converter (Excel to JSON)"
      },
      {
        to: "/admin/tasks/attendanceExcelconverter",
        label: "Attendance Converter"
      }
    ],
    []
  )

  const reports = useMemo(
    () => [
      {
        group: "Marketing",
        items: [
          {
            to: "/admin/reports/follow-up-summary",
            label: "Followup Summary",
            icon: FiRepeat
          },
          {
            to: "/admin/reports/product-wise-report",
            label: "Lead ( Staff / Product )",
            icon: FiBox
          },
          // Sales Funnel and Task Analysis are temporarily hidden. Their
          // routes remain available for direct access.
          {
            to: "/admin/transaction/lead/leadFollowUp",
            label: "In Follow-Up",
            icon: FiClock
          },
          {
            to: "/admin/transaction/lead/ownedLeadlist",
            label: "Own Lead",
            icon: FiUserCheck
          },
          {
            to: "/admin/transaction/lead/lostLeads",
            label: "Lost Leads",
            icon: FiUserX
          },
          {
            to: "/admin/reports/closed-leads",
            label: "Closed Leads",
            icon: FiUserCheck
          },
          {
            to: "/admin/reports/incentiveReport",
            label: "Incentive",
            icon: FiDollarSign,
            state: { incentiveEntry: "navbar" }
          }
        ]
      },
      {
        group: "Service",
        items: [
          {
            to: "/admin/reports/summary",
            label: "Call Summary",
            icon: FiPhoneCall
          },
          {
            to: "/admin/reports/expiry-register",
            label: "Expiry Register",
            icon: FiCalendar
          },
          {
            to: "/admin/reports/account-search",
            label: "Account Search",
            icon: FiSearch
          },
          {
            to: "/admin/reports/customer-contacts",
            label: "Customer Detail",
            icon: FiClipboard
          },
          {
            to: "/admin/reports/tally-call-summary",
            label: "Customer Call Summary",
            icon: FiClipboard
          }
        ]
      },
      {
        group: "My Activities",
        items: [
          {
            to: "/admin/reports/leave-summary",
            label: "Attendance Summary",
            icon: FiClipboard
          },
          {
            to: "/admin/reports/dailystaffactivity",
            label: "Daily Staff Activity",
            icon: FiActivity
          }
        ]
      }
    ],
    []
  )

  const menuGroups = useMemo(
    () => [
      { label: "Masters", items: masters },
      { label: "Transactions", items: transactions },
      { label: "Reports", items: reports },
      { label: "Task", items: tasks }
    ],
    [masters, transactions, reports, tasks]
  )

  const getChildItems = (label) => {
    if (label === "Product & Service") return productAndServices
    if (label === "Employee") return employeeMenu
    return []
  }

  const getVisibleReportItems = () =>
    reports.flatMap((groupItem) => groupItem.items)

  const isPathActive = (path) => location.pathname === path

  const isGroupActive = (items) =>
    items.some((item) => {
      if (item.to && location.pathname === item.to) return true
      if (item.hasChildren) {
        return getChildItems(item.label).some(
          (child) => location.pathname === child.to
        )
      }
      return false
    })

  const isReportsGroupActive = () =>
    reports.some((groupItem) =>
      groupItem.items.some((child) => location.pathname === child.to)
    )

  const DesktopLeafLink = ({ to, label }) => (
    <button
      type="button"
      onClick={() => handleSafeNavigate(to)}
      className={`block w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-medium leading-5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
        isPathActive(to)
          ? "bg-[#243145] text-white"
          : "text-slate-100 hover:bg-[#1E293B] hover:text-white"
      }`}
    >
      {label}
    </button>
  )

  const DesktopChildPanel = ({ items }) => (
    <div className="invisible absolute left-[calc(100%+8px)] top-0 z-50 max-h-[calc(100vh-88px)] min-w-[240px] max-w-[min(280px,calc(100vw-24px))] translate-x-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#162033] p-2 opacity-0 shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition-all duration-150 [scrollbar-width:thin] group-hover/child:visible group-hover/child:translate-x-0 group-hover/child:opacity-100 group-focus-within/child:visible group-focus-within/child:translate-x-0 group-focus-within/child:opacity-100">
      {items.map((child) => (
        <DesktopLeafLink key={child.to} to={child.to} label={child.label} />
      ))}
    </div>
  )

  const DesktopDropdown = ({ items }) => (
    <div className="invisible absolute left-0 top-[calc(100%+12px)] z-50 min-w-[260px] max-w-[min(320px,calc(100vw-24px))] translate-y-1 overflow-visible rounded-2xl border border-white/10 bg-[#162033] p-2 opacity-0 shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition-all duration-150 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100 group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100">
      {items.map((item) => {
        if (!item.hasChildren) {
          return (
            <DesktopLeafLink key={item.to} to={item.to} label={item.label} />
          )
        }

        const childItems = getChildItems(item.label)
        if (!childItems.length) return null

        return (
          <div key={item.label} className="group/child relative">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] font-medium leading-5 text-slate-100 transition hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>{item.label}</span>
              <FiChevronRight className="text-slate-400" size={14} />
            </button>
            <DesktopChildPanel items={childItems} />
          </div>
        )
      })}
    </div>
  )

  const DashboardDropdown = ({ items }) => (
    <div
      className={`absolute left-0 top-full z-50 min-w-[270px] pt-2 transition-all duration-150 ${dashboardMenuOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0"}`}
    >
      <div className="rounded-2xl border border-white/10 bg-[#162033] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-sky-400">
          Switch dashboard
        </div>
        {items.map((item) => (
          <button
            key={item.to}
            type="button"
            onClick={() => {
              setDashboardMenuOpen(false)
              handleSafeNavigate(item.to)
            }}
            className={`block w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${isPathActive(item.to) ? "bg-[#243145] text-white" : "text-slate-100 hover:bg-[#1E293B] hover:text-white"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )

  const DesktopReportsDropdown = ({ groups }) => (
    <div className="invisible absolute left-0 top-[calc(100%+12px)] z-50 max-h-[calc(100vh-88px)] w-64 max-w-[calc(100vw-24px)] translate-y-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#162033] p-2 opacity-0 shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition-all duration-150 [scrollbar-width:thin] group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100 group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100">
      {groups.map((groupItem, idx) => (
        <div
          key={groupItem.group}
          className={idx !== 0 ? "mt-1 border-t border-white/10 pt-2" : ""}
        >
          <div className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-sky-400">
            {groupItem.group}
          </div>
          {groupItem.items.map((child) => {
            const ChildIcon = child.icon
            return (
              <button
                key={child.to}
                type="button"
                onClick={() =>
                  handleSafeNavigate(child.to, { state: child.state })
                }
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition ${
                  isPathActive(child.to)
                    ? "bg-[#243145] text-white"
                    : "text-slate-100 hover:bg-[#1E293B] hover:text-white"
                }`}
              >
                {ChildIcon && (
                  <ChildIcon
                    className={`h-4 w-4 shrink-0 ${
                      isPathActive(child.to) ? "text-sky-400" : "text-slate-400"
                    }`}
                  />
                )}
                <span>{child.label}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )

  const IconBadge = ({ count }) =>
    count > 0 ? (
      <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
        {count > 9 ? "9+" : count}
      </span>
    ) : null

  if (hide) return null

  return (
    <>
      <header className="sticky top-0 z-50 h-16 border-b border-slate-300/70 bg-[#ADD8E6] px-4 shadow-[0_2px_12px_rgba(15,23,42,0.10)] sm:px-6">
        <div className="grid h-full w-full grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
          {/* Left */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#162033] text-slate-200 transition hover:bg-[#1E293B] xl:hidden"
              aria-label="Open menu"
            >
              <FiMenu size={18} />
            </button>

            {!sidebarHasProfile && (
              <button
                type="button"
                onClick={() => handleSafeNavigate(defaultDashboardPath)}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-lg font-bold text-white shadow-[0_6px_18px_rgba(56,189,248,0.35)]">
                  C
                </div>
                <div className="hidden text-left sm:block">
                  <div className="text-[15px] font-bold leading-4 tracking-wide text-white">
                    CAMET
                  </div>
                  <div className="text-[10px] font-medium leading-4 text-slate-100/80">
                    Admin Panel
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Center nav */}
          <div className="hidden min-w-0 xl:flex justify-center">
            <nav className="flex h-10 items-center gap-1 rounded-full border border-white/10 bg-[#081224] px-2 shadow-[0_8px_24px_rgba(0,0,0,0.22)]">
              <div
                className="relative flex items-center"
                onMouseEnter={() => setDashboardMenuOpen(true)}
                onMouseLeave={() => setDashboardMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => handleSafeNavigate(defaultDashboardPath)}
                  className={`rounded-l-full px-4 py-1 pr-2 text-[14px] font-semibold transition ${dashboardLinks.some((item) => isPathActive(item.to)) ? "bg-[#0F3A68] text-sky-300" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardMenuOpen((open) => !open)}
                  className={`flex h-7 items-center rounded-r-full px-2 text-slate-300 transition hover:bg-white/5 hover:text-white ${dashboardLinks.some((item) => isPathActive(item.to)) ? "bg-[#0F3A68]" : ""}`}
                  aria-label="Switch dashboard"
                >
                  <FiChevronDown size={13} />
                </button>
                <DashboardDropdown items={additionalDashboardLinks} />
              </div>

              {menuGroups.map((group) => {
                const isReports = group.label === "Reports"
                const visibleItems = isReports
                  ? getVisibleReportItems()
                  : group.items
                if (!visibleItems.length) return null

                const activeGroup = isReports
                  ? isReportsGroupActive()
                  : isGroupActive(group.items)

                return (
                  <div
                    key={group.label}
                    className="group/menu relative"
                    onMouseLeave={(event) => {
                      if (
                        event.currentTarget.contains(document.activeElement)
                      ) {
                        document.activeElement?.blur()
                      }
                    }}
                  >
                    <button
                      type="button"
                      className={`flex items-center gap-1.5 rounded-full px-4 py-1 text-[14px] font-semibold transition ${
                        activeGroup
                          ? "bg-[#0F3A68] text-sky-300"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{group.label}</span>
                      <FiChevronDown size={13} />
                    </button>

                    {isReports ? (
                      <DesktopReportsDropdown groups={reports} />
                    ) : (
                      <DesktopDropdown items={group.items} />
                    )}
                  </div>
                )
              })}
            </nav>
          </div>

          {/* Right */}
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden xl:flex h-10 items-center gap-1 rounded-full border border-white/10 bg-[#081224] px-2 shadow-[0_8px_24px_rgba(0,0,0,0.22)]">
              <button
                type="button"
                onClick={onNotificationClick}
                title="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white hover:text-black"
              >
                <Bell size={15} strokeWidth={2.2} />
                <IconBadge count={notificationCount} />
              </button>

              {/* <button
                type="button"
                title="Messages"
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <MessageSquareText size={15} strokeWidth={2.2} />
                <IconBadge count={messageCount} />
              </button> */}

              <div className="mx-1 h-5 w-px bg-white/10" />

              <div className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/5 hover:text-white">
                <ReportBugButton api={api} />
              </div>

              {/* <button
                type="button"
                onClick={() => handleSafeNavigate("/admin/settings")}
                title="Settings"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <Settings size={15} strokeWidth={2.2} />
              </button> */}
            </div>

            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setShowUserMenu((prev) => !prev)}
                className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#081224] pl-1.5 pr-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition hover:bg-[#0d1830]"
                aria-haspopup="menu"
                aria-expanded={showUserMenu}
              >
                {user?.profileUrl ? (
                  <img
                    src={user.profileUrl}
                    alt="Profile"
                    className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20"
                  />
                ) : (
                  <FaUserCircle className="text-[30px] text-slate-300" />
                )}

                <div className="hidden w-28 min-w-0 text-left sm:block">
                  <div className="truncate text-[12.5px] font-semibold leading-4 text-white">
                    {user?.name || "Admin User"}
                  </div>
                  <div className="truncate text-[10.5px] leading-4 text-slate-400">
                    {user?.role || "Admin"}
                  </div>
                </div>

                <ChevronDown
                  size={14}
                  className={`hidden text-slate-400 transition-transform sm:block ${
                    showUserMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-[calc(100%+10px)] z-[9999] w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#162033] py-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
                  <div className="border-b border-white/10 px-3.5 py-3">
                    <div className="truncate text-[13px] font-semibold text-white">
                      {user?.name || "Admin User"}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      {user?.role || "Admin"}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                      {Array.isArray(user?.branchName)
                        ? user.branchName.join(" | ")
                        : user?.branchName}
                    </div>
                  </div>

                  <button
                    type="button"
                    // onClick={() => handleSafeNavigate("/admin/profile")}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-100 transition hover:bg-[#1E293B]"
                  >
                    <User size={15} className="text-slate-400" />
                    My Profile
                  </button>

                  <button
                    type="button"
                    // onClick={() => handleSafeNavigate("/admin/settings")}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-100 transition hover:bg-[#1E293B]"
                  >
                    <Settings size={15} className="text-slate-400" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={onpasswordClick}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-100 transition hover:bg-[#1E293B]"
                  >
                    <FiLogOut size={15} className="rotate-180 text-slate-400" />
                    Change Password
                  </button>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false)
                      logout()
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-rose-300 transition hover:bg-rose-500/10"
                  >
                    <FiLogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm xl:hidden"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="fixed left-0 top-0 z-50 h-screen w-[88%] max-w-[360px] overflow-y-auto border-r border-white/10 bg-[#0F172A] text-white shadow-[0_20px_80px_rgba(0,0,0,0.55)] xl:hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-[15px] font-bold">
                  C
                </div>
                <div>
                  <div className="text-[14px] font-bold text-white">CAMET</div>
                  <div className="text-[10px] text-slate-400">Admin panel</div>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#162033]"
                aria-label="Close menu"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-3">
                {user?.profileUrl ? (
                  <img
                    src={user.profileUrl}
                    alt="Profile"
                    className="h-11 w-11 rounded-2xl object-cover ring-1 ring-white/10"
                  />
                ) : (
                  <FaUserCircle className="text-[36px] text-slate-400" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold">
                    {user?.name || "Admin User"}
                  </div>
                  <div className="truncate text-[12px] text-slate-400">
                    {user?.role || "Admin"}
                  </div>
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-[11px] text-slate-400">
                {Array.isArray(user?.branchName)
                  ? user.branchName.join(" | ")
                  : user?.branchName || "Branch"}
              </p>
            </div>

            <div className="p-3">
              <div className="mb-2 overflow-hidden rounded-2xl border border-white/10 bg-[#162033]">
                <button
                  type="button"
                  onClick={() => handleSafeNavigate(defaultDashboardPath)}
                  className={`block w-full px-4 py-3 text-left text-[14px] font-medium ${dashboardLinks.some((item) => isPathActive(item.to)) ? "bg-[#243145] text-white" : "text-slate-200 hover:bg-[#1E293B]"}`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMobileMenu(
                      mobileMenu === "Dashboards" ? null : "Dashboards"
                    )
                  }
                  className="flex w-full items-center justify-between border-t border-white/10 px-4 py-2.5 text-left text-xs font-semibold text-sky-300"
                >
                  <span>Switch dashboard</span>
                  {mobileMenu === "Dashboards" ? (
                    <FiChevronDown size={16} />
                  ) : (
                    <FiChevronRight size={16} />
                  )}
                </button>
                {mobileMenu === "Dashboards" && (
                  <div className="border-t border-white/10 px-2 py-1">
                    {additionalDashboardLinks.map((dashboard) => (
                      <button
                        key={dashboard.to}
                        type="button"
                        onClick={() => handleSafeNavigate(dashboard.to)}
                        className={`block w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${isPathActive(dashboard.to) ? "bg-[#243145] text-white" : "text-slate-200 hover:bg-[#1E293B]"}`}
                      >
                        {dashboard.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {menuGroups.map((group) => {
                const isReports = group.label === "Reports"
                const visibleItems = isReports
                  ? getVisibleReportItems()
                  : group.items
                if (!visibleItems.length) return null

                return (
                  <div
                    key={group.label}
                    className="mb-1 rounded-2xl border border-white/10 bg-[#162033]"
                  >
                    <button
                      onClick={() =>
                        setMobileMenu(
                          mobileMenu === group.label ? null : group.label
                        )
                      }
                      className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium text-slate-200"
                    >
                      <span>{group.label}</span>
                      {mobileMenu === group.label ? (
                        <FiChevronDown size={16} className="text-slate-400" />
                      ) : (
                        <FiChevronRight size={16} className="text-slate-400" />
                      )}
                    </button>

                    {mobileMenu === group.label && (
                      <div className="border-t border-white/10 px-2 pb-1">
                        {isReports
                          ? reports.map((groupItem) => (
                              <div key={groupItem.group} className="mb-1">
                                <div className="px-3 pb-0 pt-2 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                                  {groupItem.group}
                                </div>
                                {groupItem.items.map((child) => {
                                  const ChildIcon = child.icon
                                  return (
                                    <button
                                      key={child.to}
                                      type="button"
                                      onClick={() =>
                                        handleSafeNavigate(child.to, {
                                          state: child.state
                                        })
                                      }
                                      className={`flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium ${
                                        isPathActive(child.to)
                                          ? "bg-[#243145] text-white"
                                          : "text-slate-300 hover:bg-[#1E293B]"
                                      }`}
                                    >
                                      {ChildIcon && (
                                        <ChildIcon
                                          className={`h-4 w-4 shrink-0 ${
                                            isPathActive(child.to)
                                              ? "text-sky-400"
                                              : "text-slate-400"
                                          }`}
                                        />
                                      )}
                                      <span>{child.label}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            ))
                          : visibleItems.map((item) => {
                              if (!item.hasChildren) {
                                return (
                                  <button
                                    key={item.to}
                                    type="button"
                                    onClick={() => handleSafeNavigate(item.to)}
                                    className={`block w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${
                                      isPathActive(item.to)
                                        ? "bg-[#243145] text-white"
                                        : "text-slate-300 hover:bg-[#1E293B]"
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                )
                              }

                              const childItems = getChildItems(item.label)
                              if (!childItems.length) return null

                              return (
                                <div key={item.label}>
                                  <button
                                    onClick={() =>
                                      setMobileChildMenu(
                                        mobileChildMenu === item.label
                                          ? null
                                          : item.label
                                      )
                                    }
                                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-300 hover:bg-[#1E293B]"
                                  >
                                    <span>{item.label}</span>
                                    {mobileChildMenu === item.label ? (
                                      <FiChevronDown
                                        size={14}
                                        className="text-slate-500"
                                      />
                                    ) : (
                                      <FiChevronRight
                                        size={14}
                                        className="text-slate-500"
                                      />
                                    )}
                                  </button>

                                  {mobileChildMenu === item.label && (
                                    <div className="ml-3 border-l border-white/10 pl-2">
                                      {childItems.map((child) => (
                                        <button
                                          key={child.to}
                                          type="button"
                                          onClick={() =>
                                            handleSafeNavigate(child.to)
                                          }
                                          className={`block w-full rounded-xl px-3 py-2.5 text-left text-[13px] transition ${
                                            isPathActive(child.to)
                                              ? "bg-[#243145] text-white"
                                              : "text-slate-300 hover:bg-[#1E293B]"
                                          }`}
                                        >
                                          {child.label}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                      </div>
                    )}
                  </div>
                )
              })}

              <button
                onClick={logout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-[14px] font-semibold text-rose-300"
              >
                <FiLogOut size={15} />
                Logout
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  )
}
