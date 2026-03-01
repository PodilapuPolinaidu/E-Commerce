import { Injectable, Logger } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import { Order } from '../entities/order.entity';

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  generateInvoice(order: Order): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        // Validate required data
        if (!order) {
          throw new Error('Order data is required');
        }
        
        if (!order.user) {
          throw new Error('User data is missing from order');
        }
        
        if (!order.address) {
          throw new Error('Address data is missing from order');
        }
        
        if (!order.orderItems || order.orderItems.length === 0) {
          throw new Error('Order items are missing from order');
        }

        this.logger.log(`Generating invoice for order ${order.id} with ${order.orderItems.length} items`);

        const doc = new PDFDocument({ margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => {
          this.logger.log(`PDF generated successfully for order ${order.id}`);
          resolve(Buffer.concat(chunks));
        });
        doc.on('error', (err) => {
          this.logger.error(`PDFKit error for order ${order.id}:`, err);
          reject(err);
        });

        // Header
        doc.fontSize(24).text('INVOICE', { align: 'center' });
        doc.moveDown();
        
        // Company Info (you can customize this)
        doc.fontSize(10).text('Your Company Name', { align: 'left' });
        doc.text('123 Business Street');
        doc.text('City, State 12345');
        doc.text('Phone: +1-234-567-8900');
        doc.text('Email: info@yourcompany.com');
        doc.moveDown();

        // Order Details
        doc.fontSize(12);
        doc.text(`Order ID: #${order.id}`, { align: 'right' });
        doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, { align: 'right' });
        doc.text(`Status: ${order.status}`, { align: 'right' });
        doc.moveDown();

        // Customer Information
        doc.fontSize(14).text('Customer Information:', { underline: true });
        doc.fontSize(10);
        doc.text(`Name: ${order.user.name}`);
        doc.text(`Email: ${order.user.email}`);
        doc.text(`Phone: ${order.user.phone || 'N/A'}`);
        doc.moveDown();

        // Shipping Address
        doc.fontSize(14).text('Shipping Address:', { underline: true });
        doc.fontSize(10);
        doc.text(order.address.addressLine);
        doc.text(`${order.address.city}, ${order.address.state} ${order.address.pincode}`);
        doc.text(`Phone: ${order.address.phone}`);
        doc.moveDown();

        // Items Table Header
        doc.fontSize(12).text('Order Items:', { underline: true });
        doc.moveDown();
        
        // Table headers
        const tableTop = doc.y;
        doc.fontSize(10);
        doc.text('Product', 50, tableTop);
        doc.text('Size', 200, tableTop);
        doc.text('Color', 250, tableTop);
        doc.text('Qty', 300, tableTop);
        doc.text('Price', 350, tableTop);
        doc.text('Total', 420, tableTop);
        doc.moveDown();

        // Items
        let yPosition = doc.y;
        order.orderItems.forEach((item, index) => {
          const itemTotal = item.quantity * item.price;
          
          doc.text(item.product?.productName || item.productName, 50, yPosition);
          doc.text(item.size || 'N/A', 200, yPosition);
          doc.text(item.color || 'N/A', 250, yPosition);
          doc.text(item.quantity.toString(), 300, yPosition);
          doc.text(`$${item.price}`, 350, yPosition);
          doc.text(`$${itemTotal.toFixed(2)}`, 420, yPosition);
          
          yPosition += 20;
        });

        doc.moveDown(2);

        // Total
        doc.fontSize(14).text(`Subtotal: $${order.subtotal}`, { align: 'right' });
        if (order.couponId) {
          doc.text(`Discount: -$${order.discount || 0}`, { align: 'right' });
        }
        doc.text(`Total: $${order.totalAmount}`, { align: 'right', underline: true });

        // Footer
        doc.moveDown(3);
        doc.fontSize(10).text('Thank you for your purchase!', { align: 'center' });
        doc.text('For any questions, please contact our support team.', { align: 'center' });

        doc.end();
      } catch (error) {
        this.logger.error(`Error generating invoice for order ${order?.id}:`, error);
        reject(error);
      }
    });
  }

  // Simple test method to check if PDFKit works
  generateTestPDF(): Buffer {
    try {
      this.logger.log('Generating test PDF...');
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.fontSize(20).text('Test PDF', { align: 'center' });
      doc.moveDown();
      doc.text('This is a test PDF to verify PDFKit is working.');
      doc.end();

      this.logger.log('Test PDF generated successfully');
      return Buffer.concat(chunks);
    } catch (error) {
      this.logger.error('Error generating test PDF:', error);
      throw error;
    }
  }
} 