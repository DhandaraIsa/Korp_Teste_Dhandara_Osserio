using Microsoft.EntityFrameworkCore;
using Faturamento.Data;
using Faturamento.Services;

var builder = WebApplication.CreateBuilder(args);

// Configuration
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var conn = builder.Configuration.GetConnectionString("Faturamento") ?? "server=localhost;user=root;password=;database=faturamento_db";

builder.Services.AddDbContext<BillingDbContext>(options =>
    options.UseMySql(conn, ServerVersion.AutoDetect(conn)));

builder.Services.AddScoped<InvoiceNumberService>();
builder.Services.AddHttpClient("estoque", client =>
{
    // configured by env or appsettings
    client.BaseAddress = new Uri(builder.Configuration["EstoqueBaseUrl"] ?? "http://localhost:5001");
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();

app.Run();
