using System.Globalization;

namespace StudentLectureNoteAPI.Helpers
{
    public static class StringHelper
    {
        public static string ToTitleCase(string? text)
        {
            if (string.IsNullOrWhiteSpace(text)) return string.Empty;
            
            return CultureInfo.CurrentCulture.TextInfo.ToTitleCase(text.ToLower().Trim());
        }
    }
}
