// import jwt from "jsonwebtoken"

// const generateToken = (res, user) => {
//     const token = jwt.sign(
//     {
//       userId: user._id,
//       cmp_id: user.selected?.[0]?.company_id,
//     },
//     process.env.JWT_SECRET_KEY,
//     {
//       expiresIn: "15m",
//     }
//   );
// console.log("token",token)

//   res.cookie("jwt_primary", token, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV !== "development",
//     sameSite: "strict",
//     maxAge: 15*60* 1000
//   })
//   return token
// }

// export default generateToken

import jwt from "jsonwebtoken"

const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000

const generateToken = (res, user) => {
  const isSecureEnvironment = process.env.NODE_ENV !== "development"
  const token = jwt.sign(
    {
      userId: user._id,
      cmp_id: user.selected?.[0]?.company_id,
    },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "12h" }
  )

  res.cookie("jwt_primary", token, {
    httpOnly: true,
    secure: isSecureEnvironment,
    // The hosted frontend and API can be different origins. `none` permits
    // credentialed cross-origin requests; HTTPS is required in that case.
    sameSite: isSecureEnvironment ? "none" : "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_MS
  })

  return token
}

export default generateToken
