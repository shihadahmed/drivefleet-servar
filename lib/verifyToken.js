const { getAuth } = require("./auth");

const requireAuth = async (req, res, next) => {
  try {
    const auth = await getAuth();

    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    let session = null;

    if (token) {
      const verified = await auth.api.verifyJWT({ body: { token } });
      if (verified && verified.payload && verified.payload.sub) {
        session = {
          user: verified.payload,
        };
      }
    }

    if (!session) {
      session = await auth.api.getSession({ headers: req.headers });
    }

    if (session && session.user && !session.user.email) {
      session = await auth.api.getSession({ headers: req.headers });
    }

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! Please log in first.",
      });
    }

    req.user = session.user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication",
      error: error.message,
    });
  }
};

module.exports = requireAuth;
