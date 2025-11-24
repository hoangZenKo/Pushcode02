const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding tuition units...')

    // Tạo các đơn vị học phí mẫu
    const tuitionUnits = [
        {
            name: 'Học phí theo tín chỉ - Năm 2023',
            code: 'TUITION_2023',
            amount: 500000, // 500,000 VND/tín chỉ
            currency: 'VND',
            unitType: 'Per Credit',
            status: 'Active',
            effectiveDate: new Date('2023-01-01'),
            expirationDate: new Date('2023-12-31'),
            description: 'Học phí áp dụng cho năm 2023'
        },
        {
            name: 'Học phí theo tín chỉ - Năm 2024',
            code: 'TUITION_2024',
            amount: 500000, // 500,000 VND/tín chỉ
            currency: 'VND',
            unitType: 'Per Credit',
            status: 'Active',
            effectiveDate: new Date('2024-01-01'),
            expirationDate: new Date('2024-12-31'),
            description: 'Học phí áp dụng cho năm 2024'
        },
        {
            name: 'Học phí theo tín chỉ - Năm 2025',
            code: 'TUITION_2025',
            amount: 550000, // 550,000 VND/tín chỉ
            currency: 'VND',
            unitType: 'Per Credit',
            status: 'Active',
            effectiveDate: new Date('2025-01-01'),
            expirationDate: new Date('2025-12-31'),
            description: 'Học phí áp dụng cho năm 2025'
        },
        {
            name: 'Học phí theo tín chỉ - Mặc định',
            code: 'TUITION_DEFAULT',
            amount: 500000, // 500,000 VND/tín chỉ
            currency: 'VND',
            unitType: 'Per Credit',
            status: 'Active',
            effectiveDate: null, // Luôn hiệu lực
            expirationDate: null,
            description: 'Học phí mặc định, áp dụng khi không có đơn vị học phí cụ thể cho năm học'
        }
    ]

    for (const unit of tuitionUnits) {
        try {
            // Kiểm tra xem đã tồn tại chưa
            const existing = await prisma.tuitionUnit.findUnique({
                where: { code: unit.code }
            })

            if (existing) {
                console.log(`⏭️  Tuition unit ${unit.code} already exists, skipping...`)
            } else {
                const created = await prisma.tuitionUnit.create({
                    data: unit
                })
                console.log(`✅ Created tuition unit: ${created.code} - ${created.name}`)
            }
        } catch (error) {
            console.error(`❌ Error creating tuition unit ${unit.code}:`, error.message)
        }
    }

    console.log('✨ Seeding tuition units completed!')
}

main()
    .catch((e) => {
        console.error('❌ Error seeding tuition units:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

