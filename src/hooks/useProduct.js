import { useState, useEffect } from "react";
import axios from "axios";
import { fetchProduct } from "../api/products";

export function useProduct(id) {
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      setState({ status: "idle", data: null, error: null });
      return;
    }

    const controller = new AbortController();

    async function loadProduct() {
      setState({ status: "loading", data: null, error: null });

      try {
        const result = await fetchProduct(id, {
          signal: controller.signal,
        });

        setState({
          status: "success",
          data: result,
          error: null,
        });
      } catch (error) {
        if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
          return;
        }

        setState({
          status: "error",
          data: null,
          error: error.message,
        });
      }
    }

    loadProduct();

    return () => controller.abort();
  }, [id]);

  return state;
}