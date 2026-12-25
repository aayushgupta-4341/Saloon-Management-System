// Last stop for every error in the app
module.exports = (error, req, res, next) => {
  let status = error.status || 500;
  let message = error.message;

  if (error.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "Image should be smaller than 2 MB";
  } else if (error.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (error.name === "ValidationError") {
    status = 400;
  } else if (error.code === 11000) {
    status = 409;
    message = "This record already exists";
  }

  if (status === 500) {
    console.log(error);
    message = "Something went wrong";
  }
  res.status(status).json({ success: false, message });
};
