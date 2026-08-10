const { getAuth } = require("./auth");

const requireAuth = async (req, res, next) => {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return res.status(401).json({ 
        success: false, 
        message: "Unauthorized! Please log in first." 
      });
    }

    req.user = session.user;
    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error during authentication",
      error: error.message 
    });
  }
};

module.exports = requireAuth;