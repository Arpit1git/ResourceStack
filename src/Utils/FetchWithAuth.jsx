export const fetchWithAutoRefresh = async (url, method = 'GET', contentType = 'application/json', body = null) => {
    
 console.log(`method:${method}`);
 
    const headers = {};

    if (contentType) {
        headers['Content-Type'] = contentType;
    }


    const config = {
        method,
        headers,
        credentials: 'include'
    };

 
    if (body !== null) {
        config.body = body;
    }

      const API_URL = import.meta.env.VITE_API_URL  ;

    try {
    
        let response = await fetch(url, config);

       
        if (response.status === 401) {
            console.log("Access Token Invalid/Expired (401). Attempting Refresh...");

            try {
       
                const refreshResponse = await fetch(`${API_URL}/api/refresh`, {
                     method: 'POST',
                     credentials: 'include' ,
                     headers: { 'Content-Type': 'application/json' },
                });

               
                if (refreshResponse.ok) {
                    console.log("Token Refreshed! Retrying original request...");
                    
                    //  Retry Original Request
                    // The browser has ALREADY updated the 'accessToken' cookie from the refreshResponse.
                    // We just call fetch again, and it sends the NEW cookie automatically.
                    response = await fetch(url, config);
                
                } else {
                    // Refresh Failed (Token expired, user logged out, etc.)
                    console.error("Refresh failed. Redirecting to Login.");
                     if (window.location.pathname !== '/Login') {
                         window.location.href = '/Login';
                         }
                    
                     throw  new Error("Refresh Failed");
                }

            } catch (refreshError) {
                console.error("Error during token refresh:", refreshError);
                        if (window.location.pathname !== '/Login') {
                            window.location.href = '/Login';
                           }
                throw new Error("Token refresh failed");

            }
        }

        // console.log("response from fetchWithAutoRefresh:",response);
        const data = await response.json();
        // console.log("data from fetchWithAutoRefresh:",data);
        return data;

    } catch (error) {
        console.error("Network Request Failed:", error);
        return { success: false, message: "Network Error" };
    }
}
