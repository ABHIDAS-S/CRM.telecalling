import mongoose from "mongoose"

const CallRegistrationSchema = new mongoose.Schema(
  {
    customerid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },
    customerName: {
      type: String
    },
    callregistration: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product", // Reference to Product schema
          set: v => (v === "" ? null : v)
        },
        license: Number,
        branchName: {
          type: [{ type: String, trim: true }],
          required: [true, "Branch is required"],
          validate: {
            validator: (branches) =>
              Array.isArray(branches) &&
              branches.length > 0 &&
              branches.every(
                (branch) =>
                  typeof branch === "string" && branch.trim().length > 0
              ),
            message: "At least one valid branch name is required"
          }
        },
        timedata: {
          startTime: Date,
          endTime: Date,
          duration: String,
          token: String,
          time: String
        },
        formdata: {
          incomingNumber: String,
          token: String,
          description: String,
          callnote: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Callnote" // Reference to callnote schema
          },
          solution: String,
          status: String,
          googleReview: {
            type: String,
            enum: ["yes", "no"],
            default: "no"
          },
          attendedBy: [],
          completedBy: []
        }
      }
    ]
  },
  {
    timestamps: true
  }
)
// References
CallRegistrationSchema.index({ customerid: 1 });
CallRegistrationSchema.index({ customerName: "text" });

// callregistration array fields
CallRegistrationSchema.index({ "callregistration.product": 1 });
CallRegistrationSchema.index({ "callregistration.branchName": 1 });
CallRegistrationSchema.index({ "callregistration.formdata.status": 1 });
CallRegistrationSchema.index({ "callregistration.formdata.attendedBy": 1 });
CallRegistrationSchema.index({ "callregistration.formdata.attendedBy.callerId": 1 });
CallRegistrationSchema.index({ "callregistration.formdata.completedBy": 1 });
CallRegistrationSchema.index({ "callregistration.timedata.startTime": 1 });
CallRegistrationSchema.index({ "callregistration.formdata.attendedBy.calldate": 1 });

export default mongoose.model("CallRegistration", CallRegistrationSchema)
