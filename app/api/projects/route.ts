import { NextResponse } from 'next/server';

// অস্থায়ী ডেটাবেস (স্লাইড ১১-এর JSON ফরম্যাট অনুযায়ী)
let projects = [
  { id: 1, name: "Rahim", department: "CSE", project: "CampusConnect" },
  { id: 2, name: "Ashok", department: "CSE", project: "TuliNova Art Store" }
];

// 1. GET: ডেটা দেখা (Read data)
export async function GET() {
  return NextResponse.json(projects);
}

// 2. POST: নতুন প্রজেক্ট যোগ করা (Create data)
export async function POST(request: Request) {
  const body = await request.json();
  const newProject = {
    id: Date.now(),
    name: body.name,
    department: body.department,
    project: body.project,
  };
  projects.push(newProject);
  return NextResponse.json(newProject, { status: 201 });
}

// 3. PUT: প্রজেক্ট এডিট/আপডেট করা (Update data)
export async function PUT(request: Request) {
  const body = await request.json();
  projects = projects.map((item) =>
    item.id === body.id ? { ...item, project: body.project } : item
  );
  return NextResponse.json({ message: "Project updated" });
}

// 4. DELETE: প্রজেক্ট মুছে ফেলা (Delete data)
export async function DELETE(request: Request) {
  const { id } = await request.json();
  projects = projects.filter((item) => item.id !== id);
  return NextResponse.json({ message: "Project deleted" });
}