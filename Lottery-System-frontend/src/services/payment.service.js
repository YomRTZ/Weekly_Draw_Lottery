import axiosInstance from '../api/axios.config';

class PaymentService {
//Initiate a Chapa payment and return checkout_url + txRef
  async createPayment(amount) {
    try {
      const response = await axiosInstance.post('/payment/create', { amount });
      return {
        success: response.data?.success !== false,
        data: {
          checkout_url: response.data?.checkout_url,
          txRef: response.data?.txRef,
          paymentId: response.data?.paymentId,
        },
        message: response.data?.message,
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || error.message || 'Payment initiation failed',
      };
    }
  }


  async verifyPayment(txRef) {
    try {
      const response = await axiosInstance.get(`/payment/verify/${encodeURIComponent(txRef)}`);
      return {
        success: response.data?.success !== false,
        data: response.data || null,
        message: response.data?.message,
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || error.message || 'Payment verification failed',
      };
    }
  }
}

export default new PaymentService();


