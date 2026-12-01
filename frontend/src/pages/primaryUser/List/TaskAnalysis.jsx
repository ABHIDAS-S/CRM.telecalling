import UseFetch from "../../../hooks/useFetch"
import { useEffect, useState } from "react"
import { AiOutlineProfile } from "react-icons/ai"
import { useNavigate } from "react-router-dom"
import BarLoader from "react-spinners/BarLoader"
import { CardSkeletonLoader } from "../../../components/common/CardSkeletonLoader"
import CurrentDate from "../../../components/common/CurrentDate"
const TaskAnalysis = () => {
  const navigate = useNavigate()
  const [gridList, setgridList] = useState([])
  const [loggedUser, setLoggedUser] = useState(null)
  const [selectedCompanyBranch, setSelectedCompanyBranch] = useState(null)
  const { data: analysisleads, loading } = UseFetch(
    selectedCompanyBranch &&
      `/lead/getalltaskAnalysisLeads?selectedBranch=${selectedCompanyBranch}&mode=summary`
  )
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null")
      setLoggedUser(user)
      setSelectedCompanyBranch(user?.selected?.[0]?.branch_id || null)
    } catch {
      setLoggedUser(null)
    }
  }, [])
  useEffect(() => {
    if (!Array.isArray(analysisleads)) {
      setgridList([])
      return
    }
    setgridList(analysisleads)
  }, [analysisleads])
  /* const handleMoreClick = (id, name) => {
    const Datas = targetData?.userWiseResults
    const filteredList = (branchProduct || [])
      .filter(
        (item) =>
          item.selected?.some(
            (selectedItem) => String(selectedItem.category_id) === String(id)
          ) || String(item.category_id) === String(id)
      )
      .map((item) => item.productName || item.serviceName)
    setproductList(filteredList)
    setselectedCategory({ Id: id, categoryName: name })
   
    // const filteredselectedCategory =
    //   filteredloggedUserItem[0].categories.filter(
    //     (item) => item.categoryId === id
    //   )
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
    setOpenModal(true)
  }
  */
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
      // setacheivedProducts(
      //   filteredselectedCategory[0]?.products?.map((product) => ({
      //     productname: product.name,
      //     amount: product.achieved
      //   })) || []
      // )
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
  return (
    <div className=" h-full bg-[#ADD8E6] overflow-hidden">
      <div className="flex h-full flex-col overflow-hidden">
        <div className="flex flex-1 flex-col overflow-hidden">
          {loading && (
            <BarLoader
              cssOverride={{ width: "100%", height: "4px" }} // Tailwind's `h-4` corresponds to `16px`
              color="#4A90E2" // Change color as needed
            />
          )}
          <div className="flex flex-col flex-1 bg-[#ADD8E6]">
            <div className="flex justify-between m-2 mx-4">
              <h2 className="text-lg font-bold">Task Analysis</h2>
              <div className="flex justify-between ">
              
                <CurrentDate />
              </div>
            </div>

            <div className="h-auto border border-gray-100 p-3 mx-4 rounded-xl shadow-xl bg-white mb-3">
              {loading ? (
                <CardSkeletonLoader count={5} />
              ) : gridList && gridList.length > 0 ? (
                gridList.map((item, index) => {
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 bg-slate-100 p-3 rounded-md shadow-sm text-black text-lg cursor-pointer"
                    >
                      <div className="bg-blue-500 text-white rounded-full p-2 md:mr-10">
                        <AiOutlineProfile className="text-xl " />
                      </div>
                      <div
                        onClick={() =>
                          navigate(
                            loggedUser.role === "Admin"
                              ? `/admin/transaction/lead/taskanalysisTable/${encodeURIComponent(
                                  item.label
                                )}`
                              : `/staff/transaction/lead/taskanalysisTable/${encodeURIComponent(
                                  item.label
                                )}`,
                            {
                              state: { branchid: selectedCompanyBranch }
                            }
                          )
                        }
                        className="flex justify-between w-full px-6 py-2 bg-white shadow-xl rounded-md border border-gray-100"
                      >
                        <span className="font-medium">{item.label}</span>
                        <span className="text-gray-600">{item.value}</span>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl shadow-sm border border-dashed border-gray-300">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                    <AiOutlineProfile className="text-blue-500 text-3xl" />
                  </div>

                  <h3 className="text-xl font-semibold text-gray-700">
                    No Data Found
                  </h3>

                  <p className="text-gray-500 mt-1 text-sm">
                    There are no records available for the selected criteria.
                  </p>

                  <button
                    onClick={() => window.location.reload()}
                    className="mt-5 px-5 py-2 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition"
                  >
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>
      </div>
    </div>
    </div>
  )
}
export default TaskAnalysis
