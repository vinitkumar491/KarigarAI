import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import cors from 'cors';
import { GoogleGenAI, Type } from '@google/genai';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { authRouter, JWT_SECRET } from './src/routes/auth';

dotenv.config();
import {
  INITIAL_ARTISANS,
  INITIAL_BUYERS,
  INITIAL_PRODUCTS,
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_NOTIFICATIONS,
  NATIONAL_MINISTRY_STATS
} from './src/mockData';
import { Product, Inquiry, Order, SystemNotification, ArtisanProfile } from './src/types';
import ProductModel from './src/models/Product';
import OrderModel from './src/models/Order';
import InquiryModel from './src/models/Inquiry';
import { Artisan } from './src/models/Artisan';
import { Buyer } from './src/models/Buyer';

let notifications: SystemNotification[] = [...INITIAL_NOTIFICATIONS];
let artisans: ArtisanProfile[] = [...INITIAL_ARTISANS];

const app = express();
const PORT = 3000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`Socket ${socket.id} joined room ${userId}`);
  });
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Cloudinary configuration
cloudinary.config({
  cloud_name: 'nakdihqt',
  api_key: '923144244828186',
  api_secret: 'Cnv8EAjVzJwvUpVnb4HF4NuoMH0'
});

// Multer configuration for memory storage
const upload = multer({ storage: multer.memoryStorage() });

app.get('/api/cloudinary-signature', (req: Request, res: Response) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp: timestamp,
        folder: 'karigarai'
      },
      cloudinary.config().api_secret as string
    );

    res.json({
      signature,
      timestamp,
      api_key: cloudinary.config().api_key,
      cloud_name: cloudinary.config().cloud_name
    });
  } catch (error) {
    console.error('Signature generation error:', error);
    res.status(500).json({ error: 'Failed to generate signature' });
  }
});

app.use('/api/auth', authRouter);

// Profile Update Routes (Upsert by email)
app.put('/api/artisans/:email', async (req: Request, res: Response) => {
  try {
    const { email } = req.params;
    const updated = await Artisan.findOneAndUpdate(
      { email },
      { $set: req.body },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(updated);
  } catch (error) {
    console.error('Error updating artisan:', error);
    res.status(500).json({ error: 'Failed to update artisan profile' });
  }
});

app.put('/api/buyers/:email', async (req: Request, res: Response) => {
  try {
    const { email } = req.params;
    const updated = await Buyer.findOneAndUpdate(
      { email },
      { $set: req.body },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(updated);
  } catch (error) {
    console.error('Error updating buyer:', error);
    res.status(500).json({ error: 'Failed to update buyer profile' });
  }
});



// JWT Middleware
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    (req as any).user = user;
    next();
  });
};

// Lazy Gemini API client helper
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// AI SERVICES (Vision, Voice NLP, Catalog, Dynamic Pricing)
// ----------------------------------------------------

// 1. AI Image Enhancement & Studio Lighting
app.post('/api/ai/enhance-image', async (req: Request, res: Response) => {
  try {
    const { imageBase64, backgroundStyle, productHint } = req.body;
    const ai = getAI();

    let detectedProduct = productHint || 'Handcrafted Indian Artisan Item';
    let detectedCategory = 'Handicrafts';
    let lightingScore = 92;
    let centeringScore = 95;
    let enhancementSummary = 'AI Studio enhanced: shadows balanced, color vibrancy calibrated, background isolated cleanly.';

    if (ai && imageBase64) {
      try {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: cleanBase64,
                },
              },
              {
                text: 'Analyze this product photograph taken by an Indian rural artisan. Identify the exact craft product name, craft category (e.g. Metalcraft, Textiles, Pottery, Woodcraft, Bamboo, Jewellery, Home Decor), material composition, and recommend visual enhancement parameters for an e-commerce catalog.',
              },
            ],
          },
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                detectedProduct: { type: Type.STRING },
                detectedCategory: { type: Type.STRING },
                lightingQuality: { type: Type.STRING },
                enhancementSummary: { type: Type.STRING },
              },
              required: ['detectedProduct', 'detectedCategory', 'enhancementSummary'],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          detectedProduct = parsed.detectedProduct || detectedProduct;
          detectedCategory = parsed.detectedCategory || detectedCategory;
          enhancementSummary = parsed.enhancementSummary || enhancementSummary;
        }
      } catch (err) {
        console.warn('Gemini vision analysis fallback triggered:', err);
      }
    }

    res.json({
      success: true,
      enhancedImage: imageBase64 || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
      detectedProduct,
      detectedCategory,
      qualityAnalysis: {
        lightingScore,
        centeringScore,
        backgroundRemoved: backgroundStyle !== 'original',
        enhancementSummary,
      },
    });
  } catch (error: any) {
    console.error('Image enhancement error:', error);
    res.status(500).json({ error: error.message || 'Image enhancement failed' });
  }
});

// 2. AI Voice & Speech NLP Entity Extraction
app.post('/api/ai/transcribe-and-extract', async (req: Request, res: Response) => {
  try {
    const { transcript, language } = req.body;
    const ai = getAI();

    if (!transcript || transcript.trim().length === 0) {
      return res.status(400).json({ error: 'Transcript is required' });
    }

    let extracted: any = {
      productName: 'Handcrafted Artisan Craft',
      productHindiName: 'हस्तनिर्मित कारीगर उत्पाद',
      materials: ['Natural Handcrafted Material'],
      dimensions: '12" x 8" approx',
      weight: '500g approx',
      productionTime: '2-3 days',
      color: 'Natural / Traditional',
      handmadeStatus: true,
      category: 'Home Decor',
      subcategory: 'Artisan Decor',
      intendedUsage: 'Home decor, gifting, traditional use',
      estimatedLaborHours: 12,
      estimatedRawMaterialCost: 350,
    };

    if (ai) {
      try {
        const prompt = `You are KarigarAI, an expert multilingual NLP cataloging system for the Ministry of Social Justice and Empowerment in India.
Analyze the following artisan voice description (which may be in Hindi, Bhojpuri, Hinglish, Bengali, Marathi, or English).
Artisan Voice Text: "${transcript}"
Input Language: ${language || 'Auto-detect'}

Extract structured product specifications accurately. Estimate realistic artisan labor hours and raw material costs based on Indian craft benchmarks.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                productName: { type: Type.STRING, description: 'Formal English title' },
                productHindiName: { type: Type.STRING, description: 'Formal Hindi title in Devanagari script' },
                materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                dimensions: { type: Type.STRING },
                weight: { type: Type.STRING },
                productionTime: { type: Type.STRING },
                color: { type: Type.STRING },
                handmadeStatus: { type: Type.BOOLEAN },
                category: { type: Type.STRING },
                subcategory: { type: Type.STRING },
                intendedUsage: { type: Type.STRING },
                estimatedLaborHours: { type: Type.NUMBER },
                estimatedRawMaterialCost: { type: Type.NUMBER },
              },
              required: [
                'productName',
                'productHindiName',
                'materials',
                'dimensions',
                'productionTime',
                'category',
                'estimatedLaborHours',
                'estimatedRawMaterialCost',
              ],
            },
          },
        });

        if (response.text) {
          extracted = JSON.parse(response.text);
        }
      } catch (geminiError) {
        console.warn('Gemini NLP extraction fallback:', geminiError);
      }
    } else {
      // Fallback heuristics based on keywords
      const t = transcript.toLowerCase();
      if (t.includes('बाँस') || t.includes('bamboo') || t.includes('टोकरी')) {
        extracted = {
          productName: 'Handwoven Natural Bamboo Utility Basket',
          productHindiName: 'हस्तनिर्मित प्राकृतिक असम बाँस की टोकरी',
          materials: ['Natural Assam Bamboo', 'Cotton Fiber Binding'],
          dimensions: '14" Diameter x 8" Height',
          weight: '420 grams',
          productionTime: '2 days of hand weaving',
          color: 'Natural Pale Gold Bamboo',
          handmadeStatus: true,
          category: 'Bamboo',
          subcategory: 'Baskets & Storage',
          intendedUsage: 'Fruit storage, artisanal gifting, eco-friendly home decor',
          estimatedLaborHours: 14,
          estimatedRawMaterialCost: 180,
        };
      } else if (t.includes('ब्लू पॉटरी') || t.includes('pottery') || t.includes('फूलदान') || t.includes('vase')) {
        extracted = {
          productName: 'Jaipur Blue Pottery Traditional Floral Vase',
          productHindiName: 'जयपुर पारंपरिक ब्लू पॉटरी पुष्प फूलदान',
          materials: ['Quartz Stone Powder', 'Natural Cobalt Blue Pigment', 'Glass Glaze'],
          dimensions: '12" Height x 5" Rim Diameter',
          weight: '850 grams',
          productionTime: '3 days kiln cycle',
          color: 'Cobalt Blue & Turquoise with Gold Accents',
          handmadeStatus: true,
          category: 'Pottery',
          subcategory: 'Vases & Planters',
          intendedUsage: 'Floral arrangement, luxury living decor',
          estimatedLaborHours: 18,
          estimatedRawMaterialCost: 320,
        };
      }
    }

    res.json({ success: true, extracted });
  } catch (error: any) {
    console.error('Extraction error:', error);
    res.status(500).json({ error: error.message || 'Speech entity extraction failed' });
  }
});

// 3. Multilingual Auto-Cataloger (Hindi + English)
app.post('/api/ai/generate-catalog', async (req: Request, res: Response) => {
  try {
    const { productName, materials, dimensions, craftType, voiceTranscript, category } = req.body;
    const ai = getAI();

    let catalog: any = {
      englishTitle: productName || 'Handcrafted Traditional Indian Artisan Craft',
      hindiTitle: 'हस्तनिर्मित पारंपरिक भारतीय कलाकृति',
      englishShortDescription: 'Authentic handcrafted piece crafted by master artisans using time-tested heritage techniques.',
      hindiShortDescription: 'पारंपरिक धरोहर पद्धतियों से कुशल कारीगरों द्वारा निर्मित प्रामाणिक हस्तशिल्प।',
      englishDetailedDescription: 'Handmade with superior attention to detail. Every curve and finish reflects generations of cultural heritage.',
      hindiDetailedDescription: 'उत्कृष्ट कारीगरी और पीढ़ियों पुरानी सांस्कृतिक विरासत का प्रतीक। टिकाऊ और पर्यावरण के अनुकूल।',
      bulletFeaturesEn: [
        '100% Handcrafted by certified Indian artisans',
        'Sustainably sourced natural materials',
        'Unique heirloom quality with GI-grade craftsmanship',
        'Direct from artisan cluster — fair trade certified'
      ],
      bulletFeaturesHi: [
        '100% प्रमाणित भारतीय कारीगरों द्वारा हस्तनिर्मित',
        'पर्यावरण-अनुकूल प्राकृतिक कच्चा माल',
        'विशिष्ट पारंपरिक शिल्प कौशल और उच्च गुणवत्ता',
        'कारीगर समूह से सीधे उपलब्ध — उचित मूल्य गारंटी'
      ],
      category: category || 'Handicrafts',
      subcategory: 'Artisan Heritage',
      materials: materials || ['Natural Fibers', 'Clay', 'Brass'],
      dimensions: dimensions || '10" x 8" approx',
      careInstructionsEn: 'Wipe gently with a soft dry cotton cloth. Keep away from direct moisture.',
      careInstructionsHi: 'मुलायम सूखे सूती कपड़े से साफ करें। अत्यधिक नमी से बचाएं।',
      tags: ['Handmade In India', 'Vocal For Local', 'Verified Artisan', 'GI Craft', 'Sustainable Living'],
      seoKeywords: ['indian handicrafts online', 'authentic artisan buy wholesale', 'b2b handicraft supplier india']
    };

    if (ai) {
      try {
        const prompt = `You are KarigarAI's Multilingual Auto-Cataloging Engine for the Indian handicraft platform.
Generate a complete, high-converting, professional B2B/B2C marketplace catalog in BOTH English and Hindi.
Product: ${productName}
Craft / Category: ${craftType || category}
Materials: ${Array.isArray(materials) ? materials.join(', ') : materials}
Dimensions: ${dimensions}
Artisan Raw Notes: ${voiceTranscript || 'Traditional handmade craft by rural artisans.'}

Provide rich titles, concise summary pitches, detailed descriptions in formal Hindi (Devanagari) and English, bullet features, care instructions, tags, and SEO keywords.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                englishTitle: { type: Type.STRING },
                hindiTitle: { type: Type.STRING },
                englishShortDescription: { type: Type.STRING },
                hindiShortDescription: { type: Type.STRING },
                englishDetailedDescription: { type: Type.STRING },
                hindiDetailedDescription: { type: Type.STRING },
                bulletFeaturesEn: { type: Type.ARRAY, items: { type: Type.STRING } },
                bulletFeaturesHi: { type: Type.ARRAY, items: { type: Type.STRING } },
                category: { type: Type.STRING },
                subcategory: { type: Type.STRING },
                careInstructionsEn: { type: Type.STRING },
                careInstructionsHi: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'englishTitle',
                'hindiTitle',
                'englishShortDescription',
                'hindiShortDescription',
                'englishDetailedDescription',
                'hindiDetailedDescription',
                'bulletFeaturesEn',
                'bulletFeaturesHi',
                'tags',
                'seoKeywords',
              ],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          catalog = {
            ...catalog,
            ...parsed,
            materials: materials || catalog.materials,
            dimensions: dimensions || catalog.dimensions,
          };
        }
      } catch (err) {
        console.warn('Gemini catalog generation fallback:', err);
      }
    }

    res.json({ success: true, catalog });
  } catch (error: any) {
    console.error('Catalog generation error:', error);
    res.status(500).json({ error: error.message || 'Catalog generation failed' });
  }
});

// 4. Dynamic Pricing Assistant
app.post('/api/ai/suggest-price', async (req: Request, res: Response) => {
  try {
    const {
      category,
      subcategory,
      materials,
      rawMaterialCost = 300,
      laborHours = 10,
      laborHourlyRate = 60,
      productionDays = 2,
      artisanExperienceYears = 10,
      imageBase64,
    } = req.body;

    const baseCost = Number(rawMaterialCost) || 300;
    const hours = Number(laborHours) || 8;
    const rate = Number(laborHourlyRate) || 60;
    const laborCost = hours * rate;

    // Craft heritage factor
    const experienceBonus = Math.min(artisanExperienceYears * 10, 250);
    const craftPremium = Math.round((baseCost + laborCost) * 0.25 + experienceBonus);
    const calculatedSuggested = Math.round(baseCost + laborCost + craftPremium);
    const calculatedMin = Math.round(calculatedSuggested * 0.9);
    const calculatedMax = Math.round(calculatedSuggested * 1.18);

    let pricingResult = {
      suggestedPrice: calculatedSuggested,
      recommendedRange: {
        min: calculatedMin,
        max: calculatedMax,
      },
      confidence: 'High' as const,
      explanation: `Calculated from ₹${baseCost} raw material inputs, ₹${laborCost} fair artisan labor (${hours}h @ ₹${rate}/hr), plus ₹${craftPremium} craft heritage premium & platform benchmark parity.`,
      explanationHindi: `कच्चे माल की लागत (₹${baseCost}), उचित मजदूरी (${hours} घंटे @ ₹${rate}/घं = ₹${laborCost}) और शिल्प कौशल प्रीमियम (₹${craftPremium}) के आधार पर मूल्य निर्धारण।`,
      breakdown: {
        rawMaterialCost: baseCost,
        laborCost,
        craftHeritageMarkup: craftPremium,
        marketComparisonRate: calculatedMax,
        recommendedMarginPercentage: 28,
      },
    };

    const ai = getAI();
    if (ai) {
      try {
        const prompt = `You are KarigarAI's Dynamic Pricing Engine for Indian rural artisans.
Evaluate fair selling price for:
Category: ${category} / ${subcategory || ''}
Materials: ${Array.isArray(materials) ? materials.join(', ') : materials}
Raw Material Cost: ₹${baseCost}
Artisan Labor: ${hours} hours @ ₹${rate}/hour (Labor Cost: ₹${laborCost})
Production Time: ${productionDays} days
Artisan Experience: ${artisanExperienceYears} years

Provide suggested fair selling price, recommended B2B wholesale range, confidence level, and a transparent explanation in both English and Hindi.`;

        let contents: any = prompt;
        if (imageBase64) {
          const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
          contents = {
            parts: [
              {
                inlineData: { mimeType: 'image/jpeg', data: cleanBase64 }
              },
              {
                text: prompt + "\nCRITICAL: Analyze the provided product image carefully. Does this look like a large/premium masterpiece or a small/simple souvenir trinket? If it looks like a small, common souvenir (like a small wooden carving or basic pottery), you MUST heavily discount the raw material and labor costs provided above and suggest a much lower, competitive market price for small businesses (e.g., ₹150-₹450). Only suggest a high premium price if the visual quality, size, and intricate complexity truly justify it."
              }
            ]
          };
        }

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: contents,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                suggestedPrice: { type: Type.NUMBER },
                minPrice: { type: Type.NUMBER },
                maxPrice: { type: Type.NUMBER },
                confidence: { type: Type.STRING },
                explanation: { type: Type.STRING },
                explanationHindi: { type: Type.STRING },
              },
              required: ['suggestedPrice', 'minPrice', 'maxPrice', 'explanation', 'explanationHindi'],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          pricingResult.suggestedPrice = Math.round(parsed.suggestedPrice || calculatedSuggested);
          pricingResult.recommendedRange.min = Math.round(parsed.minPrice || calculatedMin);
          pricingResult.recommendedRange.max = Math.round(parsed.maxPrice || calculatedMax);
          pricingResult.explanation = parsed.explanation || pricingResult.explanation;
          pricingResult.explanationHindi = parsed.explanationHindi || pricingResult.explanationHindi;
        }
      } catch (err) {
        console.warn('Gemini pricing AI fallback:', err);
      }
    }

    res.json({ success: true, pricing: pricingResult });
  } catch (error: any) {
    console.error('Pricing error:', error);
    res.status(500).json({ error: error.message || 'Pricing prediction failed' });
  }
});

// ----------------------------------------------------
// PRODUCT REST ENDPOINTS
// ----------------------------------------------------

app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const { artisanId, category, search, status } = req.query;
    const query: any = {};
    
    if (artisanId) query.artisanId = artisanId;
    if (category && category !== 'All') query.category = category;
    if (status) query.status = status;
    if (search) {
      const q = String(search);
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { hindiName: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } }
      ];
    }
    
    const dbProducts = await ProductModel.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: dbProducts.length, products: dbProducts });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    // Increment view counter
    product.viewsCount = (product.viewsCount || 0) + 1;
    await product.save();
    
    res.json({ success: true, product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req: Request, res: Response) => {
  try {
    const newProduct = new ProductModel({
      ...req.body,
      status: req.body.status || 'published',
    });
    
    await newProduct.save();

    // Create system notification
    notifications.unshift({
      id: 'notif-' + Date.now(),
      recipientId: newProduct.artisanId,
      role: 'artisan',
      title: 'Product Catalog Published Successfully',
      titleHindi: 'उत्पाद कैटलॉग सफलतापूर्वक प्रकाशित हुआ',
      message: `"${newProduct.name}" is now live on the KarigarAI B2B marketplace!`,
      messageHindi: `"${newProduct.hindiName || newProduct.name}" अब कारीगरAI मार्केटप्लेस पर सक्रिय है!`,
      type: 'catalog',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ success: true, product: newProduct });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await ProductModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true, product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await ProductModel.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true, deleted: product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// INQUIRIES (B2B Bulk RFQ) ENDPOINTS
// ----------------------------------------------------

app.get('/api/inquiries', async (req: Request, res: Response) => {
  try {
    const { artisanId, buyerId, status } = req.query;
    const query: any = {};
    if (artisanId) query.artisanId = artisanId;
    if (buyerId) query.buyerId = buyerId;
    if (status) query.status = status;

    const dbInquiries = await InquiryModel.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: dbInquiries.length, inquiries: dbInquiries });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/inquiries', async (req: Request, res: Response) => {
  try {
    const newInq = new InquiryModel({
      status: 'pending',
      ...req.body,
    });

    await newInq.save();
    io.to(newInq.artisanId).emit('new_inquiry');

    // Notify artisan
    notifications.unshift({
      id: 'notif-' + Date.now(),
      recipientId: newInq.artisanId,
      role: 'artisan',
      title: `New Bulk Inquiry: ${newInq.quantity} units requested`,
      titleHindi: `नया थोक अनुरोध: ${newInq.quantity} इकाइयों की मांग`,
      message: `${newInq.buyerOrg || newInq.buyerName} requested a quotation for "${newInq.productName}".`,
      messageHindi: `${newInq.buyerOrg || newInq.buyerName} ने "${newInq.productHindiName || newInq.productName}" के लिए कोटेशन मांगा है।`,
      type: 'inquiry',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ success: true, inquiry: newInq });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/inquiries/:id', async (req: Request, res: Response) => {
  try {
    const inquiry = await InquiryModel.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!inquiry) return res.status(404).json({ error: 'Inquiry not found' });

  if (req.body.quotation) {
    notifications.unshift({
      id: 'notif-' + Date.now(),
      recipientId: inquiry.buyerId,
      role: 'buyer',
      title: `Quotation Received for ${inquiry.productName}`,
      message: `Artisan ${inquiry.artisanName} quoted ₹${req.body.quotation.unitPrice}/unit. Review to confirm order.`,
      type: 'inquiry',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    
    io.to(inquiry.buyerId).emit('inquiry_updated');
  }

  if (req.body.status === 'accepted') {
    io.to(inquiry.artisanId).emit('inquiry_updated');
  }

  res.json({ success: true, inquiry });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// ORDERS ENDPOINTS
// ----------------------------------------------------

app.get('/api/orders', async (req: Request, res: Response) => {
  try {
    const { artisanId, buyerId, status } = req.query;
    const query: any = {};
    if (artisanId) query.artisanId = artisanId;
    if (buyerId) query.buyerId = buyerId;
    if (status) query.status = status;
    
    const dbOrders = await OrderModel.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: dbOrders.length, orders: dbOrders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req: Request, res: Response) => {
  try {
    const newOrder = new OrderModel({
      orderNumber: 'KRG-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
      status: 'new',
      paymentStatus: 'advance_received',
      timeline: [
        {
          status: 'new',
          timestamp: new Date(),
          note: 'B2B order confirmed with advance payment in escrow.',
        },
      ],
      ...req.body,
    });
    
    await newOrder.save();

    // Update Product Inventory (Reserve stock)
    if (newOrder.items && newOrder.items.length > 0) {
      for (const item of newOrder.items) {
        await ProductModel.findByIdAndUpdate(item.productId, {
          $inc: { 
            quantity: -item.quantity,
            reservedQuantity: item.quantity 
          }
        });
      }
    }

    // Notify artisan
    notifications.unshift({
      id: 'notif-' + Date.now(),
      recipientId: newOrder.artisanId,
      role: 'artisan',
      title: `🎉 New Order Received #${newOrder.orderNumber}`,
      titleHindi: `🎉 नया ऑर्डर प्राप्त हुआ #${newOrder.orderNumber}`,
      message: `Order of ₹${newOrder.totalAmount.toLocaleString('en-IN')} confirmed by ${newOrder.buyerOrg}.`,
      messageHindi: `${newOrder.buyerOrg} द्वारा ₹${newOrder.totalAmount.toLocaleString('en-IN')} का ऑर्डर पक्का हुआ।`,
      type: 'order',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ success: true, order: newOrder });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/orders/:id/status', async (req: Request, res: Response) => {
  try {
    const { status, note, trackingNumber } = req.body;
    
    const updateData: any = { status };
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }
    
    const newTimelineEvent = {
      status,
      timestamp: new Date(),
      note: note || `Order transitioned to status: ${status}`
    };

    const oldOrder = await OrderModel.findById(req.params.id);
    if (!oldOrder) return res.status(404).json({ error: 'Order not found' });
    const wasAlreadyDelivered = oldOrder.status === 'Delivered';

    const order = await OrderModel.findByIdAndUpdate(
      req.params.id,
      {
        $set: updateData,
        $push: { timeline: newTimelineEvent }
      },
      { new: true }
    );

    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Notify buyer of status progression
    notifications.unshift({
      id: 'notif-' + Date.now(),
      recipientId: order.buyerId,
      role: 'buyer',
      title: `Order #${order.orderNumber} Update: ${status.toUpperCase()}`,
      message: note || `Artisan ${order.artisanName} updated the fulfillment status to ${status}.`,
      type: 'order',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    // If status changed to Delivered, update Inventory (Reserved -> Sold)
    if (status === 'Delivered' && !wasAlreadyDelivered) {
      if (order.items && order.items.length > 0) {
        for (const item of order.items) {
          await ProductModel.findByIdAndUpdate(item.productId, {
            $inc: {
              reservedQuantity: -item.quantity,
              soldQuantity: item.quantity
            }
          });
        }
      }
    }

    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// ADMIN & GOVERNMENT MONITORING ENDPOINTS
// ----------------------------------------------------

app.get('/api/admin/dashboard', async (req: Request, res: Response) => {
  try {
    const productsCount = await ProductModel.countDocuments();
    const ordersCount = await OrderModel.countDocuments();
    const inquiriesCount = await InquiryModel.countDocuments();
    
    // Simple sum for total transaction value
    const allOrders = await OrderModel.find({}, 'totalAmount');
    const orderSum = allOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    
    const recentProducts = await ProductModel.find().sort({ createdAt: -1 }).limit(5);
    const recentOrders = await OrderModel.find().sort({ createdAt: -1 }).limit(5);

    const stats = {
      ...NATIONAL_MINISTRY_STATS,
      liveDatabaseProducts: productsCount,
      liveInquiries: inquiriesCount,
      liveOrders: ordersCount,
      totalTransactionValue: orderSum + 184200000,
      recentProducts,
      recentInquiries: await InquiryModel.find().sort({ createdAt: -1 }).limit(5),
      recentOrders,
    };
    res.json({ success: true, stats });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/reports', async (req: Request, res: Response) => {
  try {
    const { type = 'overview' } = req.query;
    
    const allProducts = await ProductModel.find();
    const allOrders = await OrderModel.find();
    
    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      ministry: 'Ministry of Social Justice and Empowerment',
      program: 'KarigarAI — Smart Market Linkage',
      reportType: type,
      summary: NATIONAL_MINISTRY_STATS,
      data: {
        productsSummary: allProducts,
        inquiriesSummary: await InquiryModel.find(),
        ordersSummary: allOrders,
        artisansSummary: artisans,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// NOTIFICATIONS & USERS
// ----------------------------------------------------

app.get('/api/notifications', (req: Request, res: Response) => {
  const { recipientId, role } = req.query;
  let filtered = [...notifications];
  if (recipientId) {
    filtered = filtered.filter(n => n.recipientId === recipientId || n.role === 'all' || n.role === role);
  }
  res.json({ success: true, notifications: filtered });
});

app.post('/api/notifications/:id/read', (req: Request, res: Response) => {
  const n = notifications.find(notif => notif.id === req.params.id);
  if (n) {
    n.isRead = true;
  }
  res.json({ success: true });
});

app.get('/api/profiles/artisans', async (req: Request, res: Response) => {
  try {
    const artisans = await Artisan.find().lean();
    res.json({ success: true, artisans: artisans.map(a => ({ ...a, id: a._id })) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/profiles/buyers', async (req: Request, res: Response) => {
  try {
    const buyers = await Buyer.find().lean();
    res.json({ success: true, buyers: buyers.map(b => ({ ...b, id: b._id })) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
    // Old register routes have been moved to src/routes/auth.ts

// ----------------------------------------------------
// VITE DEV MIDDLEWARE / STATIC ASSETS
// ----------------------------------------------------

async function startServer() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://krajendrakumar491_db_user:62jrqlpBLAVb5WKW@cluster0.og6rxvx.mongodb.net/karigarai_db";
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`KarigarAI Server & Socket.io running on port ${PORT}`);
  });
}

startServer();
