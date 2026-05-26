export enum OrderStatus {
  PENDING = 'PENDING',       // Sipariş alındı, onay bekliyor
  APPROVED = 'APPROVED',     // Onaylandı, hazırlanıyor
  SHIPPED = 'SHIPPED',       // Kargoya/Kuryeye verildi
  DELIVERED = 'DELIVERED',   // Teslim edildi (Başarı!)
  CANCELLED = 'CANCELLED',   // Kullanıcı veya Admin iptal etti
  RETURNED = 'RETURNED'      // İade edildi
}