using Microsoft.AspNetCore.Mvc;
using MyApi.Models;
using MyApi.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;


namespace MyApi.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class KliyanController : ControllerBase
    {
        private readonly AppDbContext _context;

        public KliyanController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Kliyan>>> GetKliyans()
        {
            return await _context.Kliyans.ToListAsync();
        }
        [HttpGet("{id}")]
        public async Task<ActionResult<Kliyan>> GetKliyan(int id)
        {
            var kliyan = await _context.Kliyans.FindAsync(id);
            if (kliyan == null)
            {
                return NotFound();
            }
            return Ok(kliyan);
        }

        [HttpPost]
        public async Task<ActionResult<Kliyan>> CreateKliyan(KliyanDto kliyanDto)
        {
            var kliyan = new Kliyan
            {
                Name = kliyanDto.Name,
                Email = kliyanDto.Email,
                Phone = kliyanDto.Phone
            };

            _context.Kliyans.Add(kliyan);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetKliyans), new { id = kliyan.Id }, kliyan);
        }
        [HttpPut("{id}")]
        public async Task<ActionResult<Kliyan>> UpdateKliyan(int id, KliyanDto kliyanDto)
        {
            var kliyan = await _context.Kliyans.FindAsync(id);
            if (kliyan == null)
            {
                return NotFound();
            }

            kliyan.Name = kliyanDto.Name;
            kliyan.Email = kliyanDto.Email;
            kliyan.Phone = kliyanDto.Phone;

            _context.Kliyans.Update(kliyan);
            await _context.SaveChangesAsync();

            return Ok(kliyan);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteKliyan(int id)
        {
            var kliyan = await _context.Kliyans.FindAsync(id);
            if (kliyan == null)
            {
                return NotFound();
            }

            _context.Kliyans.Remove(kliyan);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}   
    
    
    
