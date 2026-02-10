import axios from "axios";

export const uploadFiles = (formData) => {
  return axios.post("http://localhost:1000/upload", formData);
};
