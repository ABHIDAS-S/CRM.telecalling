import LeaveApplication from "../../components/primaryUser/LeaveApplication"
import CallRegistration from "../../pages/primaryUser/register/CallRegistration"
import LeadAllocationTable from "../../pages/primaryUser/List/LeadAllocationTable"
import LeadFollowUp from "../../pages/primaryUser/List/LeadFollowUp"
// import ComingSoon from "../../pages/common/ComingSoon"
import LeadEdit from "../../pages/primaryUser/edit/LeadEdit"
import LeadRegister from "../../pages/primaryUser/register/LeadRegister"
// import MultipleLeadCreation from "../../pages/common/MultipleLeadCreation"
import OwnLeadList from "../../pages/common/OwnLeadList"
import Reallocation from "../../pages/primaryUser/List/Reallocation"
import ReallocationTable from "../../pages/primaryUser/List/ReallocationTable"
import LeadTask from "../../pages/primaryUser/List/LeadTask"
import TaskAnalysis from "../../pages/primaryUser/List/TaskAnalysis"
import TaskAnalysisTable from "../../pages/primaryUser/List/TaskAnalysisTable"
import PaymentHistory from "../../pages/primaryUser/List/PaymentHistory"
import CollectionUpdate from "../../pages/primaryUser/List/CollectionUpdate"
import LeadClosed from "../../pages/primaryUser/edit/LeadClosed"
import LostLeads from "../../pages/common/LostLeads"
import ClosedLeads from "../../pages/primaryUser/List/ClosedLeads"
import MultipleLeadCreation from "../../pages/common/MultipleLeadCreation"
import VerifiedCollections from "../../pages/primaryUser/List/VerifiedCollections"
import { components } from "react-select"
const stafftransactionsRoutes = [
  { path: "/staff/transaction/lead", component: LeadRegister },
  { path: "/staff/transaction/multiple-leads", component: MultipleLeadCreation },
  { path: "/staff/transaction/lead/leadClosed", component: LeadClosed },
  { path: "/staff/transaction/call-registration", component: CallRegistration },
  { path: "/staff/transaction/leave-application", component: LeaveApplication },
  {
    path: "/staff/transaction/lead/leadAllocation",
    component: LeadAllocationTable
  },
  { path: "/staff/transaction/lead/taskanalysisTable/:label", component: TaskAnalysisTable },
  { path: "/staff/transaction/lead/paymenthistory", component: PaymentHistory },
  { path: "/staff/transaction/lead/taskAnalysis", component: TaskAnalysis },
  { path: "/staff/transaction/lead/ownedLeadlist", component: OwnLeadList },
  { path: "/staff/transaction/lead/leadEdit", component: LeadEdit },
  { path: "/staff/transaction/lead/leadFollowUp", component: LeadFollowUp },
  { path: "/staff/transaction/lead/leadTask", component: LeadTask },
  { path: "/staff/transaction/lead/lostLeads", component: LostLeads },
  { path: "/staff/transaction/lead/closed-leads", component: ClosedLeads },
  { path: "/staff/transaction/lead/leadReallocation", component: Reallocation },
  { path: "/staff/transaction/lead/reallocationTable/:label", component: ReallocationTable },
  { path: "/staff/transaction/lead/collectionUpdate", component: CollectionUpdate },
  { path: "/staff/transaction/lead/verifiedCollections", component: VerifiedCollections }

]

export default stafftransactionsRoutes
