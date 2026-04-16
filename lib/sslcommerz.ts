export async function initSSLCommerzPayment(data: any) {
  const isLive = process.env.SSLCOMMERZ_IS_SANDBOX !== "true";
  const baseUrl = `https://${isLive ? "securepay" : "sandbox"}.sslcommerz.com`;
  const url = `${baseUrl}/gwprocess/v4/api.php`;

  const payload = new URLSearchParams();
  payload.append("store_id", process.env.SSLCOMMERZ_STORE_ID || "");
  payload.append("store_passwd", process.env.SSLCOMMERZ_STORE_PASSWORD || "");
  
  // Mapping our data to SSLCommerz expected keys
  Object.keys(data).forEach(key => {
    payload.append(key, data[key]?.toString() || "");
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: payload.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`SSLCommerz API Error: ${errorText}`);
  }

  return await response.json();
}
