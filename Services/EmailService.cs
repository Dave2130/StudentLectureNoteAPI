using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace StudentLectureNoteAPI.Services
{
    public class EmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task SendAsync(string to, string subject, string body)
        {
            var section = _config.GetSection("EmailSettings");
            var msg = new MailMessage
            {
                From = new MailAddress(section["SenderEmail"]!, section["SenderName"]),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            msg.To.Add(to);

            using var client = new SmtpClient(section["SmtpHost"], int.Parse(section["SmtpPort"]!))
            {
                Credentials = new NetworkCredential(section["Username"], section["Password"]),
                EnableSsl = true
            };

            await client.SendMailAsync(msg);
        }
    }
}
