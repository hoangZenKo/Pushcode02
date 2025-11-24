import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper function: Tìm TuitionUnit phù hợp với năm học
async function getActiveTuitionUnit(year: number) {
    const yearStart = new Date(year, 0, 1); // 1/1 của năm
    const yearEnd = new Date(year, 11, 31); // 31/12 của năm

    const tuitionUnits = await prisma.tuitionUnit.findMany({
        where: {
            status: 'Active',
            unitType: 'Per Credit',
            OR: [
                {
                    effectiveDate: { lte: yearEnd },
                    expirationDate: { gte: yearStart }
                },
                {
                    effectiveDate: { lte: yearEnd },
                    expirationDate: null // Còn hiệu lực
                },
                {
                    effectiveDate: null,
                    expirationDate: null // Luôn hiệu lực
                }
            ]
        },
        orderBy: {
            amount: 'asc' // Sắp xếp theo giá tăng dần để lấy giá thấp nhất
        }
    });

    return tuitionUnits.length > 0 ? tuitionUnits[0] : null;
}

// GET /api/tuition-reports/by-major?majorId=xxx&years=5
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const majorId = searchParams.get('majorId');
        const years = parseInt(searchParams.get('years') || '5');

        if (!majorId) {
            return NextResponse.json(
                { error: 'majorId parameter is required' },
                { status: 400 }
            );
        }

        // Lấy thông tin ngành
        const major = await prisma.major.findUnique({
            where: { id: majorId },
            include: {
                faculty: {
                    include: {
                        school: {
                            include: {
                                university: true
                            }
                        }
                    }
                }
            }
        });

        if (!major) {
            return NextResponse.json(
                { error: 'Major not found' },
                { status: 404 }
            );
        }

        // Lấy tất cả Curriculum của ngành
        const allCurricula = await prisma.curriculum.findMany({
            where: {
                majorId: majorId,
                status: { in: ['Active', 'Draft'] }
            },
            orderBy: {
                academicYear: 'desc'
            }
        });

        // Xác định các năm học từ Curriculum
        const academicYears = [...new Set(allCurricula.map(c => c.academicYear))]
            .sort()
            .reverse()
            .slice(0, years); // Lấy N năm gần đây nhất

        // Tính học phí cho mỗi năm
        const reportData: any[] = [];
        let previousTuition: number | null = null;

        for (const academicYear of academicYears) {
            const yearMatch = academicYear.match(/^(\d{4})/);
            if (!yearMatch) continue;

            const yearStart = parseInt(yearMatch[1]);
            const tuitionUnit = await getActiveTuitionUnit(yearStart);

            if (!tuitionUnit) {
                reportData.push({
                    academicYear,
                    yearStart,
                    curriculumId: null,
                    curriculumCode: null,
                    curriculumName: null,
                    totalCredits: null,
                    creditPrice: null,
                    totalTuition: null,
                    yearChange: null,
                    tuitionUnit: null,
                    error: `No active tuition unit found for year ${yearStart}`
                });
                continue;
            }

            const creditPrice = Number(tuitionUnit.amount);

            // Tìm Curriculum của năm học này, chọn CTĐT có số tín chỉ ít nhất
            const yearCurricula = allCurricula.filter(c => c.academicYear === academicYear);
            if (yearCurricula.length === 0) {
                reportData.push({
                    academicYear,
                    yearStart,
                    curriculumId: null,
                    curriculumCode: null,
                    curriculumName: null,
                    totalCredits: null,
                    creditPrice: creditPrice,
                    totalTuition: null,
                    yearChange: null,
                    tuitionUnit: {
                        code: tuitionUnit.code,
                        name: tuitionUnit.name,
                        amount: creditPrice
                    },
                    error: 'No curriculum found for this academic year'
                });
                continue;
            }

            // Sắp xếp theo số tín chỉ tăng dần, lấy CTĐT có số tín chỉ ít nhất
            const minCurriculum = yearCurricula.sort((a, b) => a.totalCredits - b.totalCredits)[0];
            const totalTuition = minCurriculum.totalCredits * creditPrice;

            // Tính % thay đổi so với năm trước
            let yearChange: number | null = null;
            if (previousTuition !== null && previousTuition > 0) {
                yearChange = ((totalTuition - previousTuition) / previousTuition) * 100;
            }

            reportData.push({
                academicYear,
                yearStart,
                curriculumId: minCurriculum.id,
                curriculumCode: minCurriculum.code,
                curriculumName: minCurriculum.name,
                totalCredits: minCurriculum.totalCredits,
                creditPrice: creditPrice,
                totalTuition: totalTuition,
                yearChange: yearChange,
                tuitionUnit: {
                    code: tuitionUnit.code,
                    name: tuitionUnit.name,
                    amount: creditPrice,
                    effectiveDate: tuitionUnit.effectiveDate,
                    expirationDate: tuitionUnit.expirationDate
                }
            });

            previousTuition = totalTuition;
        }

        // Đảo ngược để hiển thị từ cũ đến mới
        reportData.reverse();

        return NextResponse.json({
            major: {
                id: major.id,
                code: major.code,
                name: major.name,
                faculty: {
                    name: major.faculty.name,
                    school: {
                        name: major.faculty.school.name,
                        university: {
                            name: major.faculty.school.university.name
                        }
                    }
                }
            },
            data: reportData,
            summary: {
                yearsAnalyzed: reportData.filter(d => d.totalTuition !== null).length,
                minTuition: reportData.length > 0 && reportData.some(d => d.totalTuition !== null)
                    ? Math.min(...reportData.filter(d => d.totalTuition !== null).map(d => d.totalTuition!))
                    : null,
                maxTuition: reportData.length > 0 && reportData.some(d => d.totalTuition !== null)
                    ? Math.max(...reportData.filter(d => d.totalTuition !== null).map(d => d.totalTuition!))
                    : null,
                averageTuition: reportData.filter(d => d.totalTuition !== null).length > 0
                    ? reportData
                        .filter(d => d.totalTuition !== null)
                        .reduce((sum, d) => sum + d.totalTuition!, 0) /
                    reportData.filter(d => d.totalTuition !== null).length
                    : null
            }
        });
    } catch (error) {
        console.error('Error generating tuition report by major:', error);
        return NextResponse.json(
            { error: 'Failed to generate tuition report' },
            { status: 500 }
        );
    }
}




