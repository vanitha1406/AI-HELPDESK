import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Keywords for routing
const ESTATE_KEYWORDS = ['ac', 'air conditioner', 'fan', 'smartboard', 'projector', 'bench', 'desk', 'light', 'electricity', 'switch', 'socket', 'speaker', 'maintenance', 'cleaning', 'classroom', 'washroom', 'tap', 'leakage', 'plumbing', 'paint', 'window', 'door', 'infrastructure', 'furniture'];
const DISCIPLINARY_KEYWORDS = ['ragging', 'harass', 'bully', 'fight', 'abuse', 'threat', 'misbehave', 'strict', 'rule', 'misconduct', 'theft', 'argument', 'discipline', 'clash', 'smoke', 'prohibited', 'drugs', 'alcohol', 'uniform', 'id card', 'bunking'];
const TRANSPORT_KEYWORDS = ['accident', 'tire', 'puncture', 'delay', 'bus', 'vehicle', 'transport', 'shuttle', 'driver', 'route', 'timing', 'breakdown', 'pickup', 'drop', 'pass', 'route mapping', 'driver behavior'];
const CANTEEN_KEYWORDS = ['canteen', 'food', 'hygiene', 'cockroach', 'taste', 'meal', 'lunch', 'menu', 'price', 'quality', 'water', 'snack', 'breakfast', 'dinner', 'dirty', 'plates', 'drinking water', 'overcharging'];
const PLACEMENT_KEYWORDS = ['placement', 'drive', 'registration', 'resume', 'interview', 'company', 'offer', 'internship', 'career', 'aptitude', 'training', 'coordinator', 'tsg', 'eligibility', 'pre-placement', 'mock interview', 'tpo'];
const HOSTEL_KEYWORDS = ['hostel', 'water supply', 'room repair', 'warden', 'laundry', 'mess', 'roommate', 'electrician', 'plumber', 'curfew', 'entry', 'exit', 'security', 'hot water', 'lift', 'furniture', 'bed', 'closet'];
const LIBRARY_KEYWORDS = ['library', 'books', 'borrow', 'return', 'fine', 'id card', 'renewal', 'study space', 'journal', 'magazine', 'digital library', 'ebook', 'reference', 'librarian', 'reading room'];
const ACCOUNTS_KEYWORDS = ['fee', 'payment', 'pension', 'tuition', 'scholarship', 'receipt', 'refund', 'due', 'challan', 'billing', 'transaction', 'bank', 'fine', 'concession', 'accounts'];
const EXAMINATION_KEYWORDS = ['exami', 'result', 'marksheet', 'transcript', 'hall ticket', 'admit card', 'revaluation', 'backlog', 'supply', 'timetable', 'credits', 'grade', 'gpa', 'cgpa', 'certificate'];
const SPORTS_KEYWORDS = ['sports', 'gym', 'playground', 'cricket', 'football', 'badminton', 'tournament', 'equipment', 'kit', 'coach', 'fitness', 'match', 'game', 'indoor', 'outdoor'];
const IT_KEYWORDS = ['wifi', 'internet', 'network', 'router', 'laptop', 'desktop', 'computer', 'server', 'portal', 'login error', 'access denied', 'otp', 'application', 'site', 'vpn', 'software', 'hardware', 'system', 'lab pc'];

const DEPT_MAP: Record<string, string[]> = {
  disciplinary: DISCIPLINARY_KEYWORDS,
  transport: TRANSPORT_KEYWORDS,
  canteen: CANTEEN_KEYWORDS,
  placement: PLACEMENT_KEYWORDS,
  hostel: HOSTEL_KEYWORDS,
  library: LIBRARY_KEYWORDS,
  accounts: ACCOUNTS_KEYWORDS,
  examination: EXAMINATION_KEYWORDS,
  sports: SPORTS_KEYWORDS,
  it: IT_KEYWORDS,
  estate: ESTATE_KEYWORDS,
};

function determinePriority(title: string, description: string, isSOS: boolean): string {
  if (isSOS) return 'CRITICAL';
  
  const text = (title + ' ' + description).toLowerCase();
  
  // Critical Safety/Security Issues
  if (['fire', 'blood', 'unconscious', 'breathing', 'heart', 'suicide', 'weapon'].some(kw => text.includes(kw))) {
    return 'CRITICAL';
  }

  // High Priority Incidents
  if (['ragging', 'harass', 'fight', 'abuse', 'threat', 'accident', 'theft', 'injury', 'bully'].some(kw => text.includes(kw))) {
    return 'HIGH';
  }
  
  // Standard operational issues default to MEDIUM, simple maintenance to LOW if detected
  if (['cleaning', 'light', 'fan', 'bench'].some(kw => text.includes(kw)) && text.length < 50) {
    return 'LOW';
  }

  return 'MEDIUM';
}

function determineDepartmentSlug(description: string, isSOS: boolean): string {
  if (isSOS) return 'hospital';
  
  const text = (description).toLowerCase();
  
  let bestDept = 'estate';
  let maxScore = 0;
  
  for (const [slug, keywords] of Object.entries(DEPT_MAP)) {
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        score += 1;
        if (['ragging', 'accident', 'hospital', 'wifi', 'bus', 'fee'].includes(keyword)) score += 3;
      }
    }
    
    if (score > maxScore) {
      maxScore = score;
      bestDept = slug;
    }
  }
  
  return bestDept;
}

function extractLocation(text: string): string | null {
  if (!text) return null;
  const patterns = [
    /(?:Room|Rm|R)\.?\s*(\d+[a-z]?)/i,
    /(?:Block|Blk|B)\.?\s*(\d+[a-z]?)/i,
    /(?:Lab|Laboratory|Lab No)\s*(\d+|[a-z]+(?:\s*[a-z]+)*)/i,
    /(?:Floor|Fl)\.?\s*(\d+(?:st|nd|rd|th)?)/i,
    /([a-z]+\s+block)/i,
    /(canteen|hostel|library|gym|playground|lab)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[0].trim().toUpperCase();
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rollNumber, title, description, isSOS, macAddress, photoUrl } = body;
    let { location } = body;
    
    // Auto-detect location if not provided
    if (!location) {
      location = extractLocation(description) || extractLocation(title);
    }
    
    if (!rollNumber || !title || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!rollNumber.toUpperCase().includes('7R')) {
      return NextResponse.json({ error: 'INVALID COLLEGE CODE: Access restricted to CMRTC students only.' }, { status: 403 });
    }

    // Upsert User
    const user = await prisma.user.upsert({
      where: { rollNumber: rollNumber.toUpperCase() },
      update: {},
      create: { rollNumber: rollNumber.toUpperCase(), role: 'STUDENT' }
    });

    const deptSlug = determineDepartmentSlug(description, isSOS);
    
    // Get Department
    const department = await prisma.department.findUnique({
      where: { slug: deptSlug }
    });
    
    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 500 });
    }

    // --- SLA Initialization ---
    // Automatically set assignedAt and calculate deadline based on routed department
    const now = new Date();
    const defaultPriority = determinePriority(title, description, isSOS);
    
    // Attempt to get SLA Rule for this dept/priority
    const slaRule = await prisma.sLARule.findFirst({
      where: { deptId: department.id, priority: defaultPriority }
    });
    
    let deadline = null;
    let slaHours = null;
    
    if (slaRule) {
      deadline = new Date(now);
      deadline.setHours(deadline.getHours() + slaRule.slaHours);
      slaHours = slaRule.slaHours;
    }

    // Create Ticket
    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        isSOS: isSOS || false,
        status: isSOS ? 'ASSIGNED' : 'PENDING',
        priority: defaultPriority,
        studentId: user.id,
        deptId: department.id,
        assignedAt: now, // Auto-assigned to department
        deadline,
        slaHours,
        macAddress,
        photoUrl,
        location
      },
      include: {
        department: true
      }
    });

    // Log Creation in Audit
    await prisma.auditLog.create({
      data: {
        ticketId: ticket.id,
        action: 'TICKET_CREATE',
        performedBy: user.id,
        details: `Ticket created and auto-routed to ${department.name}. Priority: ${defaultPriority}. Deadline: ${deadline?.toLocaleString() || 'N/A'}`
      }
    });

    return NextResponse.json({ 
      success: true, 
      ticket,
      department: department.name 
    }, { status: 201 });

  } catch (error) {
    console.error('Ticket creation error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rollNumber = searchParams.get('rollNumber');
    const deptSlug = searchParams.get('deptSlug');
    const getAll = searchParams.get('all') === 'true';

    if (getAll) {
      const tickets = await prisma.ticket.findMany({
        include: { 
          department: true,
          student: true
        },
        orderBy: [
          { isSOS: 'desc' },
          { createdAt: 'desc' }
        ]
      });
      return NextResponse.json(tickets);
    }

    if (rollNumber) {
      const user = await prisma.user.findUnique({
        where: { rollNumber }
      });
      
      if (!user) return NextResponse.json([]);
      
      const tickets = await prisma.ticket.findMany({
        where: { studentId: user.id },
        include: { department: true },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json(tickets);
    }
    
    if (deptSlug) {
      const dept = await prisma.department.findUnique({
        where: { slug: deptSlug }
      });
      
      if (!dept) return NextResponse.json({ error: 'Department not found' }, { status: 404 });
      
      const tickets = await prisma.ticket.findMany({
        where: { deptId: dept.id },
        include: { student: true },
        orderBy: [
          { isSOS: 'desc' }, // SOS always first
          { createdAt: 'desc' }
        ]
      });
      return NextResponse.json(tickets);
    }

    return NextResponse.json({ error: 'Missing query parameters' }, { status: 400 });
  } catch (error) {
    console.error('Ticket fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
