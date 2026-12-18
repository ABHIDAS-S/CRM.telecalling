import { useEffect, useState } from "react"
import useCachedFetch from "../../hooks/useCachedFetch"
import useMediaQuery from "@mui/material/useMediaQuery"
import { BranchSelect } from "./BranchSelect"
import { removeLocalStorageItem, setLocalStorageItem } from "../../helper/localstorage"
import { useLocation, useNavigate } from "react-router-dom"
import { setsliceselectedBranch } from "../../../slices/companyBranchSlice.js"
import { useSelector } from "react-redux"
import api from "../../api/api"
import SkeletonTable from "../loader/SkeletonTable"
import Sidebar from "./Sidebar"
import { toast } from "react-toastify"
import { useDispatch } from "react-redux"
export const StaticSidebar = ({
  selectedMonths,
  yearSelected,
  activePeriod,
  onYearChange,
  setcategoryId,
  onselectedPeriodChange,
  setselectedCategory,
  setproductList,
  selectedCategory,
  parentperiodmode,
  onpasswordClick,
  onperformanceModalClick,
  setTargetData,
  targetData,
  onavataropenClick,
  setacheivedProducts
}) => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const [categorylist, setcategorylist] = useState([])
  const [selectedPeriod, setselectedPeriod] = useState("")
  const [selectedYear, setSelectedYear] = useState(yearSelected)
  const [periodMode, setperiodMode] = useState(parentperiodmode)
  const user = useSelector((state) => state.auth.user)
  const [branchOptions, setbranchOptions] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(selectedMonths)
  const isMobile = useMediaQuery("(max-width:1023px)")
  const [achievedPoints, setachievedPoints] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile)
  const selectedBranch = useSelector((b) => b.companyBranch.selectedBranch)
  const {
    data,
    loading: targetLoading,
    isRefreshing: targetRefreshing,
    error: targetError,
    isOffline: targetOffline,
    refresh: refreshTarget
  } = useCachedFetch(
    selectedBranch &&
      selectedMonth &&
      selectedYear &&
      periodMode &&
      `/target/gettargetresult?month=${selectedMonth}&year=${selectedYear}&periodMode=${periodMode}&selectedBranch=${selectedBranch}`
  )
  // The target-result endpoint remains the source for target/category cards.
  // Achieved Points must use the same calculation as Incentive Report.
  const reportPeriod = activePeriod || selectedPeriod
  const { data: incentiveReport } = useCachedFetch(
    selectedBranch && selectedYear && reportPeriod
      ? `/target/getIncentiveReport?year=${selectedYear}&period=${encodeURIComponent(reportPeriod)}&selectedBranch=${selectedBranch}`
      : null
  )
  const { data: branchProduct = [] } = useCachedFetch(
    selectedBranch
      ? `/product/getallbranchProduct?branch=${selectedBranch}`
      : null
  )
  const { data: branchlist } = useCachedFetch("/branch/getBranch")
  useEffect(() => {
    if (selectedCategory) {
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
      const filteredloggedUserItem = data?.userWiseResults?.filter(
        (item) => item.userId === user?._id
      ) || []
      const filteredselectedCategory =
        filteredloggedUserItem[0]?.categories.filter(
          (item) => item.categoryId === selectedCategory?.Id
        )
      if (filteredselectedCategory && filteredselectedCategory.length) {
        const products = filteredselectedCategory.flatMap((item) =>
          (item?.products || []).map((product) => ({
            productname: product.name,
            amount: product.achieved
          }))
        )

        const combinedProducts = Object.values(
          products.reduce((acc, product) => {
            if (!acc[product.productname]) {
              acc[product.productname] = {
                productname: product.productname,
                amount: 0
              }
            }

            acc[product.productname].amount += product.amount || 0

            return acc
          }, {})
        )

        setacheivedProducts(combinedProducts)
      } else {
        setacheivedProducts([])
      }
    }
  }, [branchProduct, data, selectedCategory, setacheivedProducts, setproductList, user?._id])
  useEffect(() => {
    setSidebarOpen(!isMobile)
  }, [isMobile])

  useEffect(() => {
    setperiodMode(parentperiodmode)
  }, [parentperiodmode])

  useEffect(() => {
    setSelectedYear(yearSelected)
  }, [yearSelected])

  useEffect(() => {
    const defaultPeriod = data?.selectedPeriodName
    if (defaultPeriod && defaultPeriod !== selectedPeriod) {
      setselectedPeriod(defaultPeriod)
      onselectedPeriodChange?.(defaultPeriod, selectedMonth)
    }
  }, [
    data?.selectedPeriodName,
    onselectedPeriodChange,
    selectedMonth,
    selectedPeriod
  ])

  useEffect(() => {
    setSelectedMonth(selectedMonths)
  }, [selectedMonths])

  useEffect(() => {
    if (!branchlist) return
    if (!user) return

    const isLeadRelatedRoute = /ownedLeadlist|leadfollowup|leadReallocation|lostLeads|leadallocation|reallocation|closed-leads|follow-up-summary|leadreport|product-wise-report|sales-funel|collectionUpdate|taskanalysis|incentivereport|markettingdashboard|researchandDevelopment|leadtask|workallocation/i.test(location.pathname)
    const accessibleBranches = isLeadRelatedRoute
      ? user.leadAccessibleBranches || user.selected || []
      : user.selected || []
    const uniqueBranches = [
      ...new Map(
        accessibleBranches
          .filter((branch) => branch?.branch_id)
          .map((branch) => [
            String(branch.branch_id),
            { id: branch.branch_id, label: branch.branchName }
          ])
      ).values()
    ]
    setbranchOptions(uniqueBranches)

    const isCurrentBranchAvailable = uniqueBranches.some(
      (branch) => String(branch.id) === String(selectedBranch)
    )
    if (isCurrentBranchAvailable) return

    const nextBranch = uniqueBranches[0]?.id ?? null
    if (nextBranch) {
      setLocalStorageItem("selectedBranch", nextBranch)
    } else {
      removeLocalStorageItem("selectedBranch")
    }
    dispatch(setsliceselectedBranch(nextBranch))
  }, [branchlist, dispatch, location.pathname, selectedBranch, user])
  useEffect(() => {
    // A filter change briefly has no result; retain the previous sidebar
    // values until the replacement request finishes.
    if (!data) return
    if (data?.userWiseResults && data?.userWiseResults.length && user?._id) {
      setTargetData(data)
      setselectedPeriod(data?.selectedPeriodName)

      const uniqueCategories = [
        ...new Map(
          data.userWiseResults
            .flatMap((userItem) => userItem.categories || [])
            .map((category) => [
              category.categoryId,
              {
                categoryId: category.categoryId,
                categoryName: category.categoryName
              }
            ])
        ).values()
      ]
      const updatedCategories = uniqueCategories
        .map((cat) => {
          const matchedCategories =
            data.userWiseResults
              ?.flatMap((userItem) => userItem.categories || [])
              .filter((c) => c.categoryId === cat.categoryId) || []

          const totalTarget = matchedCategories.reduce(
            (sum, c) => sum + (c.target || 0),
            0
          )
          const totalAchieved = matchedCategories.reduce(
            (sum, c) => sum + (c.achieved || 0),
            0
          )
          return {
            ...cat,
            achievedamount: totalAchieved,
            targetamount: totalTarget
          }
        })
        .sort((a, b) => {
          const aPercent =
            a.targetamount > 0 ? a.achievedamount / a.targetamount : 0
          const bPercent =
            b.targetamount > 0 ? b.achievedamount / b.targetamount : 0
          return bPercent - aPercent
        })
      setcategorylist(updatedCategories)
    } else {
      setTargetData([])
      setcategorylist([])
    }
  }, [data, setTargetData, user?._id])

  useEffect(() => {
    if (!incentiveReport || !user?._id) return

    const branch = incentiveReport.branches?.find(
      (item) => String(item.branchId) === String(selectedBranch)
    )
    const reportUser = branch?.users?.find(
      (item) => String(item.userId) === String(user._id)
    )

    setachievedPoints(Number(reportUser?.totalAmount) || 0)
  }, [incentiveReport, selectedBranch, user?._id])

  const handlepasswordChange = async (payload) => {
    try {
      const updatepassword = await api.put("/auth/updatepassword", payload)

      if (updatepassword.status === 200) {
        toast.success(updatepassword.data.message)
      } else {
        toast.error("Something went wrong")
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update password")
      throw error
    }
  }

  const toggleSidebar = () => {
    if (!isMobile) {
      setSidebarOpen((prev) => !prev)
    }
  }
  const handleMoreClick = (categoryid, categoryName) => {
    const filteredList = branchProduct
      .filter(
        (item) =>
          item.selected?.some(
            (selectedItem) =>
              String(selectedItem.category_id) === String(categoryid)
          ) || String(item.category_id) === String(categoryid)
      )
      .map((item) => item.productName || item.serviceName)
    setproductList(filteredList)
    setselectedCategory({
      Id: categoryid,
      categoryName
    })
    setcategoryId(categoryid)
    onperformanceModalClick()
  }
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
      console.error(err)
      toast.error("Logout failed, please try again")
    }
  }
  const handleBranchChange = (branch) => {
    try {
      setLocalStorageItem("selectedBranch", branch)
      dispatch(setsliceselectedBranch(branch))
    } catch (err) {
      console.error("Dispatch error:", err)
    }
  }

  return (
    <>
      <div
        className={`${
          isMobile
            ? `fixed left-0 top-0 z-40 h-screen ${
                sidebarOpen ? "" : "pointer-events-none"
              }`
            : "relative h-full"
        }`}
      >
        <div
          className={`h-full transition-transform duration-300 ease-in-out ${
            isMobile
              ? sidebarOpen
                ? "translate-x-0 pointer-events-auto"
                : "-translate-x-full pointer-events-none"
              : "translate-x-0"
          }`}
        >
          <div
            className={`h-full ${
              isMobile ? "w-[74vw] max-w-[320px]" : "w-auto"
            }`}
          >
            {targetData && (
              <Sidebar
                handleMoreClick={handleMoreClick}
                onpasswordClick={onpasswordClick}
                onperformanceModalClick={onperformanceModalClick}
                onLogoutClick={logout}
                selectedYear={selectedYear}
                setSelectedYear={(value) => {
                  setSelectedYear(value)
                  onYearChange?.(value)
                }}
                targetData={targetData}
                onselectedPeriodChange={onselectedPeriodChange}
                onavataropenClick={onavataropenClick}
                achievedPoints={achievedPoints}
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                user={user}
                selectedBranch={selectedBranch}
                setselectedBranch={handleBranchChange}
                branchOptions={branchOptions}
                categorylist={categorylist}
                targetLoading={targetLoading}
                targetRefreshing={targetRefreshing}
                targetError={targetError}
                targetOffline={targetOffline}
                onRetryTarget={refreshTarget}
                BranchSelect={BranchSelect}
                SkeletonTable={SkeletonTable}
                onPasswordChange={handlepasswordChange}
                isMobile={isMobile}
              />
            )}
          </div>
        </div>
      </div>

      {isMobile && sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[2px]"
        />
      )}
    </>
  )
}

export default StaticSidebar
